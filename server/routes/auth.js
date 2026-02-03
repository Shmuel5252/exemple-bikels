const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ServiceLog = require('../models/ServiceLog');
const { uploadBike } = require('../middleware/upload');

// Register Route
router.post('/register', async (req, res) => {
    const { username, email, password, bikeDetails, whatsappNumber } = req.body;

    try {
        // Check if user exists
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new user
        user = new User({
            username,
            email,
            password: hashedPassword,
            bikeDetails,
            whatsappNumber
        });

        await user.save();

        // Create JWT Payload
        const payload = {
            user: {
                id: user.id
            }
        };

        // Sign Token
        jwt.sign(
            payload,
            process.env.JWT_SECRET || 'secret_token_123', // Use env var in production
            { expiresIn: '30d' },
            (err, token) => {
                if (err) throw err;
                res.json({ token, user: { id: user.id, username: user.username, email: user.email } });
            }
        );
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Login Route
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        // Check user
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid Credentials' });
        }

        // Validate password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid Credentials' });
        }

        // Return Token
        const payload = {
            user: {
                id: user.id
            }
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET || 'secret_token_123',
            { expiresIn: '30d' },
            (err, token) => {
                if (err) throw err;
                res.json({ token, user: { id: user.id, username: user.username, email: user.email } });
            }
        );
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Middleware to verify token (Ideally move to middleware file)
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

// GET /api/auth/me - Get current user profile
router.get('/me', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        const userObj = user.toObject();

        // Add full image URL if profileImage exists and is not already a URL
        if (userObj.profileImage && !userObj.profileImage.startsWith('http')) {
            userObj.profileImageUrl = `http://localhost:5000/uploads/bikes/${userObj.profileImage}`;
        } else {
            userObj.profileImageUrl = userObj.profileImage;
        }

        res.json(userObj);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// PUT /api/auth/me - Update user profile with file upload support
router.put('/me', auth, uploadBike.single('bikePhoto'), async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // If file uploaded, save filename
        if (req.file) {
            user.profileImage = req.file.filename;
        } else if (req.body.profileImage) {
            // Fallback to URL if provided (backward compatibility)
            user.profileImage = req.body.profileImage;
        }

        // Update bike details if provided
        if (req.body.bikeDetails) {
            const details = JSON.parse(req.body.bikeDetails);
            if (details.model !== undefined) user.bikeDetails.model = details.model;
            if (details.year !== undefined) user.bikeDetails.year = details.year;
            if (details.engineSize !== undefined) user.bikeDetails.engineSize = details.engineSize;
            if (details.basePrice !== undefined) user.bikeDetails.basePrice = Number(details.basePrice);
            if (details.category !== undefined) {
                // Validate category enum
                if (['Road', 'Off-road', 'Adventure'].includes(details.category)) {
                    user.bikeDetails.category = details.category;
                }
            }
        }

        // Direct basePrice update support
        if (req.body.basePrice !== undefined) {
            user.bikeDetails.basePrice = Number(req.body.basePrice);
        }

        await user.save();

        const userObj = user.toObject();
        // Add full image URL to response
        if (userObj.profileImage && !userObj.profileImage.startsWith('http')) {
            userObj.profileImageUrl = `http://localhost:5000/uploads/bikes/${userObj.profileImage}`;
        } else {
            userObj.profileImageUrl = userObj.profileImage;
        }

        res.json(userObj);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// GET /api/auth/market-value - Calculate market value based on bike price and service investment
router.get('/market-value', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Get total service investment
        const serviceLogs = await ServiceLog.find({ userId: req.user.id });
        const serviceInvestment = serviceLogs.reduce((total, log) => total + log.cost, 0);

        // Get base price
        const basePrice = user.bikeDetails?.basePrice || 0;

        // Calculate market value: Base Price + 50% of Service Investment
        const serviceBonus = serviceInvestment * 0.5;
        const marketValue = basePrice + serviceBonus;

        res.json({
            basePrice,
            serviceInvestment,
            serviceBonus,
            marketValue,
            breakdown: {
                base: basePrice,
                serviceTotal: serviceInvestment,
                serviceBonus: serviceBonus
            }
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
