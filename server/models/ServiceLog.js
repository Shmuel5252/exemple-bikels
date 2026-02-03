const mongoose = require('mongoose');

const ServiceLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    date: {
        type: Date,
        required: true,
        default: Date.now
    },
    type: {
        type: String, // e.g., 'Oil Change', 'Tires', 'General Checkup'
        required: true
    },
    description: {
        type: String,
        required: true
    },
    mileage: {
        type: Number,
        required: true
    },
    cost: {
        type: Number,
        required: true
    },
    garage: {
        type: String,
        default: ''
    },
    image: {
        type: String, // Storing filename
        default: ''
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('ServiceLog', ServiceLogSchema);
