const express = require('express');
const router = express.Router();
const { checkRouteWeather } = require('../utils/weatherHelper');

// POST /api/weather - Check weather for a specific route
router.post('/', async (req, res) => {
    const { start, end } = req.body;

    // Basic validation
    if (!start || !end || !start.lat || !start.lon || !end.lat || !end.lon) {
        return res.status(400).json({
            message: 'Invalid coordinates. Please provide Start and End points with lat/lon.'
        });
    }

    try {
        const weatherAnalysis = await checkRouteWeather(start, end);
        res.json(weatherAnalysis);
    } catch (err) {
        console.error('Route Weather Error:', err.message);
        res.status(500).json({ message: 'Server Error analyzing weather.' });
    }
});

module.exports = router;
