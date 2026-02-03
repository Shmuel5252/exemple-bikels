require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
const Route = require('./models/Route');
const Ride = require('./models/Ride');
const authRoutes = require('./routes/auth');
const serviceRoutes = require('./routes/services');
const weatherRoutes = require('./routes/weatherRoutes');
const ServiceLog = require('./models/ServiceLog');
const MarketplaceItem = require('./models/MarketplaceItem');
const { uploadRoute } = require('./middleware/upload');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: 'http://localhost:5173', // Allow Frontend
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));
app.use(express.json());

// Serve static files for uploads
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Database Connection
// Database Connection
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/motoroute');
        console.log('MongoDB Connected Successfully');
    } catch (err) {
        console.error('MongoDB connection error:', err.message);
        process.exit(1); // Exit process with failure
    }
};
connectDB();

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/services', require('./routes/services'));
app.use('/api/weather', require('./routes/weatherRoutes'));
app.use('/api/marketplace', require('./routes/marketplace'));
app.use('/api/rides', require('./routes/rides'));

// GET Directions Proxy
app.get('/api/routes/directions', async (req, res) => {
    const { origin, destination } = req.query;
    const API_KEY = process.env.GOOGLE_MAPS_API_KEY || process.env.Maps_API_KEY;

    if (!API_KEY) {
        return res.status(500).json({ message: 'Server missing Google Maps API Key' });
    }

    try {
        const response = await axios.get(`https://maps.googleapis.com/maps/api/directions/json`, {
            params: {
                origin,
                destination,
                key: API_KEY,
                mode: 'driving'
            }
        });

        if (response.data.status !== 'OK') {
            console.warn(`[Google Maps API] Status: ${response.data.status}`);
            if (response.data.error_message) console.warn(`[Google Maps API] Message: ${response.data.error_message}`);
        }

        res.json(response.data);
    } catch (err) {
        console.error('Directions API proxy error:', err.message);
        res.status(500).json({ message: 'Failed to fetch directions' });
    }
});

app.get('/api/routes', async (req, res) => {
    try {
        const { category } = req.query;
        let filter = {};

        // Filter by category if provided
        if (category && ['Road', 'Off-road', 'Adventure'].includes(category)) {
            filter.category = category;
        }

        const routes = await Route.find(filter).sort({ createdAt: -1 });
        // Add full image URL and color metadata to each route
        const routesWithImages = routes.map(route => {
            const routeObj = route.toObject();
            if (routeObj.image && !routeObj.image.startsWith('http')) {
                routeObj.imageUrl = `http://localhost:5000/uploads/routes/${routeObj.image}`;
            } else {
                routeObj.imageUrl = routeObj.image;
            }
            // Add category-specific color
            const colorMap = {
                'Road': '#3b82f6',
                'Off-road': '#92400e',
                'Adventure': '#059669'
            };
            routeObj.categoryColor = colorMap[routeObj.category] || '#3b82f6';
            return routeObj;
        });
        res.json(routesWithImages);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET feed
app.get('/api/feed', async (req, res) => {
    try {
        const recentRoutes = await Route.find().sort({ createdAt: -1 }).limit(5);

        // Add full image URLs to routes
        const routesWithImages = recentRoutes.map(route => {
            const routeObj = route.toObject();
            if (routeObj.image && !routeObj.image.startsWith('http')) {
                routeObj.imageUrl = `http://localhost:5000/uploads/routes/${routeObj.image}`;
            } else {
                routeObj.imageUrl = routeObj.image;
            }
            return routeObj;
        });

        // Fetch recent marketplace items for "Community Updates"
        const recentMarketplace = await MarketplaceItem.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('seller', 'username');

        // Fetch recent service logs for "Community Updates"
        const recentServices = await ServiceLog.find()
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('userId', 'username');

        // Fetch recent group rides for "Community Updates"
        const recentRides = await Ride.find({ status: 'upcoming' })
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('organizer', 'username');

        // Transform marketplace items into updates
        const marketplaceUpdates = recentMarketplace.map(item => ({
            id: item._id,
            type: 'marketplace',
            text: `${item.seller ? item.seller.username : 'A User'} listed ${item.title} for sale`,
            date: item.createdAt
        }));

        // Transform service logs into updates
        const serviceUpdates = recentServices.map(log => ({
            id: log._id,
            type: 'service',
            text: `${log.userId ? log.userId.username : 'A User'} just added a service log: ${log.type}`,
            date: log.createdAt
        }));

        // Transform rides into updates
        const rideUpdates = recentRides.map(ride => ({
            id: ride._id,
            type: 'ride',
            text: `${ride.organizer ? ride.organizer.username : 'A User'} created a ${ride.category} group ride: ${ride.title}`,
            date: ride.createdAt,
            category: ride.category,
            rideDate: ride.date
        }));

        // Combine all and sort by date descending
        const updates = [...marketplaceUpdates, ...serviceUpdates, ...rideUpdates]
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 5);

        res.json({
            recentRoutes: routesWithImages,
            communityUpdates: updates,
            marketplaceItems: recentMarketplace.slice(0, 3), // Return 3 real items for the quick view
            upcomingRides: recentRides.slice(0, 3) // Return 3 upcoming rides
        });
    } catch (err) {
        console.error("Feed error:", err);
        res.status(500).json({ message: err.message });
    }
});

// POST new route with image upload
app.post('/api/routes', uploadRoute.single('image'), async (req, res) => {
    console.log("Received POST /api/routes with data:", req.body);
    console.log("Uploaded file:", req.file);

    try {
        // Parse location if it's a string
        let location = req.body.location;
        if (typeof location === 'string') {
            location = JSON.parse(location);
        }

        const route = new Route({
            name: req.body.name,
            description: req.body.description,
            location: location,
            difficulty: req.body.difficulty,
            category: req.body.category || 'Road',
            pathData: req.body.pathData || '',
            length: req.body.length,
            image: req.file ? req.file.filename : ''
        });

        const newRoute = await route.save();
        console.log("Saved route:", newRoute);

        // Add full image URL to response
        const routeObj = newRoute.toObject();
        if (routeObj.image) {
            routeObj.imageUrl = `http://localhost:5000/uploads/routes/${routeObj.image}`;
        }

        res.status(201).json(routeObj);
    } catch (err) {
        console.error("Error saving route:", err);
        res.status(400).json({ message: err.message, error: err });
    }
});

// DELETE route
app.delete('/api/routes/:id', async (req, res) => {
    try {
        const route = await Route.findByIdAndDelete(req.params.id);
        if (!route) return res.status(404).json({ message: 'Route not found' });
        res.json({ message: 'Route deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET Weather proxy
app.get('/api/weather', async (req, res) => {
    const { lat, lon } = req.query;
    const API_KEY = process.env.OPENWEATHER_API_KEY;

    if (!API_KEY) {
        return res.status(500).json({ message: 'Server missing OpenWeather API Key' });
    }

    try {
        const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather`, {
            params: {
                lat,
                lon,
                appid: API_KEY,
                units: 'metric'
            }
        });
        res.json(response.data);
    } catch (err) {
        console.error('Weather API Error:', err.message);
        res.status(500).json({ message: 'Failed to fetch weather data' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
