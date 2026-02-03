const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Ride = require('../models/Ride');
const Route = require('../models/Route');

// Auth Middleware
const auth = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) return res.status(401).json({ message: 'No token, authorization denied' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_token_123');
        req.user = decoded.user;
        next();
    } catch (err) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};

// POST /api/rides - Create new group ride
router.post('/', auth, async (req, res) => {
    try {
        const { title, description, date, time, meetingPoint, routeId, category, maxParticipants } = req.body;

        // Validate required fields
        if (!title || !date || !time || !meetingPoint || !category) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        // Validate category
        if (!['Road', 'Off-road', 'Adventure'].includes(category)) {
            return res.status(400).json({ message: 'Invalid category' });
        }

        // If routeId is provided, verify it exists
        if (routeId) {
            const route = await Route.findById(routeId);
            if (!route) {
                return res.status(404).json({ message: 'Route not found' });
            }
        }

        const ride = new Ride({
            title,
            description,
            date,
            time,
            meetingPoint,
            routeId: routeId || null,
            category,
            maxParticipants: maxParticipants || 20,
            organizer: req.user.id,
            participants: [] // Organizer must explicitly join
        });

        await ride.save();

        // Populate organizer and route info before sending response
        const populatedRide = await Ride.findById(ride._id)
            .populate('organizer', 'username email')
            .populate('routeId', 'name description category length')
            .populate('participants', 'username');

        res.status(201).json(populatedRide);
    } catch (err) {
        console.error('Create ride error:', err.message);
        res.status(500).json({ message: 'Server Error' });
    }
});

// GET /api/rides/my-rides - Get current user's upcoming rides
router.get('/my-rides', auth, async (req, res) => {
    try {
        // Set date to beginning of today to catch all upcoming rides
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const rides = await Ride.find({
            participants: { $in: [req.user.id] }, // Use $in operator for array matching
            date: { $gte: today },
            status: 'upcoming'
        })
            .populate('organizer', 'username email profileImage')
            .populate('routeId', 'name description category length')
            .populate('participants', 'username profileImage')
            .sort({ date: 1 }); // Sort by date ascending (soonest first)

        console.log(`Found ${rides.length} upcoming rides for user ${req.user.id}`);
        res.json(rides);
    } catch (err) {
        console.error('Get my rides error:', err.message);
        res.status(500).json({ message: 'Server Error' });
    }
});

// GET /api/rides/:id - Get single ride by ID
router.get('/:id', async (req, res) => {
    try {
        const ride = await Ride.findById(req.params.id)
            .populate('organizer', 'username email profileImage whatsappNumber')
            .populate('routeId', 'name description category length pathData location')
            .populate('participants', 'username email profileImage bikeDetails');

        if (!ride) {
            return res.status(404).json({ message: 'Ride not found' });
        }

        res.json(ride);
    } catch (err) {
        console.error('Get ride error:', err.message);
        res.status(500).json({ message: 'Server Error' });
    }
});

// GET /api/rides - Get all rides with optional filtering
router.get('/', async (req, res) => {
    try {
        const { category, status, startDate, endDate } = req.query;

        let filter = {};

        // Filter by category
        if (category && ['Road', 'Off-road', 'Adventure'].includes(category)) {
            filter.category = category;
        }

        // Filter by status
        if (status && ['upcoming', 'completed', 'cancelled'].includes(status)) {
            filter.status = status;
        } else {
            // Default to showing only upcoming rides
            filter.status = 'upcoming';
        }

        // Filter by date range
        if (startDate || endDate) {
            filter.date = {};
            if (startDate) filter.date.$gte = new Date(startDate);
            if (endDate) filter.date.$lte = new Date(endDate);
        }

        const rides = await Ride.find(filter)
            .populate('organizer', 'username email profileImage')
            .populate('routeId', 'name description category length')
            .populate('participants', 'username profileImage')
            .sort({ date: 1 }); // Sort by date ascending

        res.json(rides);
    } catch (err) {
        console.error('Get rides error:', err.message);
        res.status(500).json({ message: 'Server Error' });
    }
});

// PUT /api/rides/:id - Update ride (organizer only)
router.put('/:id', auth, async (req, res) => {
    try {
        const ride = await Ride.findById(req.params.id);

        if (!ride) {
            return res.status(404).json({ message: 'Ride not found' });
        }

        // Check if user is the organizer
        if (ride.organizer.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to update this ride' });
        }

        const { title, description, date, time, meetingPoint, routeId, category, maxParticipants, status } = req.body;

        // Update fields if provided
        if (title) ride.title = title;
        if (description !== undefined) ride.description = description;
        if (date) ride.date = date;
        if (time) ride.time = time;
        if (meetingPoint) ride.meetingPoint = meetingPoint;
        if (routeId !== undefined) ride.routeId = routeId;
        if (category && ['Road', 'Off-road', 'Adventure'].includes(category)) {
            ride.category = category;
        }
        if (maxParticipants) ride.maxParticipants = maxParticipants;
        if (status && ['upcoming', 'completed', 'cancelled'].includes(status)) {
            ride.status = status;
        }

        await ride.save();

        const updatedRide = await Ride.findById(ride._id)
            .populate('organizer', 'username email')
            .populate('routeId', 'name description category length')
            .populate('participants', 'username');

        res.json(updatedRide);
    } catch (err) {
        console.error('Update ride error:', err.message);
        res.status(500).json({ message: 'Server Error' });
    }
});

// DELETE /api/rides/:id - Delete ride (organizer only)
router.delete('/:id', auth, async (req, res) => {
    try {
        const ride = await Ride.findById(req.params.id);

        if (!ride) {
            return res.status(404).json({ message: 'Ride not found' });
        }

        // Check if user is the organizer
        if (ride.organizer.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized to delete this ride' });
        }

        await Ride.findByIdAndDelete(req.params.id);
        res.json({ message: 'Ride deleted successfully' });
    } catch (err) {
        console.error('Delete ride error:', err.message);
        res.status(500).json({ message: 'Server Error' });
    }
});

// POST /api/rides/:id/join - Join a ride
router.post('/:id/join', auth, async (req, res) => {
    try {
        const ride = await Ride.findById(req.params.id);

        if (!ride) {
            return res.status(404).json({ message: 'Ride not found' });
        }

        // Check if ride is upcoming
        if (ride.status !== 'upcoming') {
            return res.status(400).json({ message: 'Cannot join a ride that is not upcoming' });
        }

        // Check if already joined
        if (ride.participants.includes(req.user.id)) {
            return res.status(400).json({ message: 'You have already joined this ride' });
        }

        // Check if ride is full
        if (ride.participants.length >= ride.maxParticipants) {
            return res.status(400).json({ message: 'This ride is full' });
        }

        ride.participants.push(req.user.id);
        await ride.save();

        const updatedRide = await Ride.findById(ride._id)
            .populate('organizer', 'username email')
            .populate('routeId', 'name description category length')
            .populate('participants', 'username profileImage');

        res.json(updatedRide);
    } catch (err) {
        console.error('Join ride error:', err.message);
        res.status(500).json({ message: 'Server Error' });
    }
});

// POST /api/rides/:id/leave - Leave a ride
router.post('/:id/leave', auth, async (req, res) => {
    try {
        const ride = await Ride.findById(req.params.id);

        if (!ride) {
            return res.status(404).json({ message: 'Ride not found' });
        }

        // Check if user is in participants
        if (!ride.participants.includes(req.user.id)) {
            return res.status(400).json({ message: 'You are not part of this ride' });
        }

        ride.participants = ride.participants.filter(
            participant => participant.toString() !== req.user.id
        );
        await ride.save();

        const updatedRide = await Ride.findById(ride._id)
            .populate('organizer', 'username email')
            .populate('routeId', 'name description category length')
            .populate('participants', 'username profileImage');

        res.json(updatedRide);
    } catch (err) {
        console.error('Leave ride error:', err.message);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
