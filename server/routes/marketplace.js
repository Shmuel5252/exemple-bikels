const express = require('express');
const router = express.Router();
const MarketplaceItem = require('../models/MarketplaceItem');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { uploadMarketplace } = require('../middleware/upload');

// Middleware to verify token
const verifyToken = (req, res, next) => {
    const token = req.header('x-auth-token');
    if (!token) return res.status(401).json({ msg: 'No token, authorization denied' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_token_123');
        req.user = decoded.user;
        next();
    } catch (err) {
        console.error('Token verification error:', err.message);
        res.status(401).json({ msg: 'Token is not valid' });
    }
};


// GET /api/marketplace - Get all items
router.get('/', async (req, res) => {
    try {
        const items = await MarketplaceItem.find().populate('seller', 'username email profileImage').sort({ createdAt: -1 });

        // Add full image URLs
        const itemsWithImages = items.map(item => {
            const itemObj = item.toObject();
            if (itemObj.image && !itemObj.image.startsWith('http')) {
                itemObj.imageUrl = `http://localhost:5000/uploads/marketplace/${itemObj.image}`;
            } else {
                itemObj.imageUrl = itemObj.image;
            }
            return itemObj;
        });

        res.json(itemsWithImages);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// POST /api/marketplace - Create item with file upload
router.post('/', verifyToken, uploadMarketplace.single('image'), async (req, res) => {
    try {
        const { title, price, description, category } = req.body;

        const newItem = new MarketplaceItem({
            title,
            price,
            description,
            category,
            image: req.file ? req.file.filename : '',
            seller: req.user.id
        });

        const item = await newItem.save();
        await item.populate('seller', 'username profileImage');

        // Add full image URL to response
        const itemObj = item.toObject();
        if (itemObj.image) {
            itemObj.imageUrl = `http://localhost:5000/uploads/marketplace/${itemObj.image}`;
        }

        res.json(itemObj);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// DELETE /api/marketplace/:id - Delete item (Owner only)
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const item = await MarketplaceItem.findById(req.params.id);

        if (!item) {
            return res.status(404).json({ msg: 'Item not found' });
        }

        // Check user
        if (item.seller.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        await item.deleteOne();
        res.json({ msg: 'Item removed' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ msg: 'Item not found' });
        }
        res.status(500).send('Server Error');
    }
});

module.exports = router;
