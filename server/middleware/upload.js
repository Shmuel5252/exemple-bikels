const multer = require('multer');
const path = require('path');

// Configure storage for routes
const routeStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/routes/');
    },
    filename: function (req, file, cb) {
        // Generate unique filename: timestamp + random string + original extension
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'route-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// Configure storage for marketplace
const marketplaceStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/marketplace/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'marketplace-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// Configure storage for bike photos
const bikeStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/bikes/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'bike-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// Configure storage for service logs
const serviceStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/services/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'service-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter to accept only images
const imageFilter = function (req, file, cb) {
    // Accept images only
    if (!file.mimetype.startsWith('image/')) {
        return cb(new Error('Only image files are allowed!'), false);
    }
    cb(null, true);
};

// Create upload middleware for routes
const uploadRoute = multer({
    storage: routeStorage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: imageFilter
});

// Create upload middleware for marketplace
const uploadMarketplace = multer({
    storage: marketplaceStorage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: imageFilter
});

// Create upload middleware for bike photos
const uploadBike = multer({
    storage: bikeStorage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: imageFilter
});

// Create upload middleware for service logs
const uploadService = multer({
    storage: serviceStorage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: imageFilter
});

module.exports = {
    uploadRoute,
    uploadMarketplace,
    uploadBike,
    uploadService
};
