const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const ServiceLog = require('../models/ServiceLog');
const { uploadService } = require('../middleware/upload');

// Middleware to verify token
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

// GET /api/services - Get all logs for current user
router.get('/', auth, async (req, res) => {
    try {
        const logs = await ServiceLog.find({ userId: req.user.id }).sort({ date: -1 });

        // Add full image URL to each log
        const logsWithImages = logs.map(log => {
            const logObj = log.toObject();
            if (logObj.image && !logObj.image.startsWith('http')) {
                logObj.imageUrl = `http://localhost:5000/uploads/services/${logObj.image}`;
            } else {
                logObj.imageUrl = logObj.image;
            }
            return logObj;
        });

        res.json(logsWithImages);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// POST /api/services - Add a new service log with image support
router.post('/', auth, uploadService.single('image'), async (req, res) => {
    const { date, type, description, mileage, cost, garage } = req.body;

    try {
        const newLog = new ServiceLog({
            userId: req.user.id,
            date,
            type,
            description,
            mileage: Number(mileage),
            cost: Number(cost),
            garage,
            image: req.file ? req.file.filename : ''
        });

        const log = await newLog.save();
        const logObj = log.toObject();
        if (logObj.image) {
            logObj.imageUrl = `http://localhost:5000/uploads/services/${logObj.image}`;
        }

        res.json(logObj);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// PUT /api/services/:id - Update a service log
router.put('/:id', auth, uploadService.single('image'), async (req, res) => {
    try {
        let log = await ServiceLog.findById(req.params.id);
        if (!log) return res.status(404).json({ message: 'Log not found' });

        // Ensure user owns log
        if (log.userId.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const { date, type, description, mileage, cost, garage } = req.body;

        const updateData = {
            date,
            type,
            description,
            mileage: Number(mileage),
            cost: Number(cost),
            garage
        };

        if (req.file) {
            updateData.image = req.file.filename;
        }

        log = await ServiceLog.findByIdAndUpdate(
            req.params.id,
            { $set: updateData },
            { new: true }
        );

        const logObj = log.toObject();
        if (logObj.image && !logObj.image.startsWith('http')) {
            logObj.imageUrl = `http://localhost:5000/uploads/services/${logObj.image}`;
        } else {
            logObj.imageUrl = logObj.image;
        }

        res.json(logObj);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// DELETE /api/services/:id - Delete a service log
router.delete('/:id', auth, async (req, res) => {
    try {
        const log = await ServiceLog.findById(req.params.id);
        if (!log) return res.status(404).json({ message: 'Log not found' });

        // Ensure user owns log
        if (log.userId.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await ServiceLog.findByIdAndDelete(req.params.id);
        res.json({ message: 'Log removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
