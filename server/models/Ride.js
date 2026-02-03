const mongoose = require('mongoose');

const RideSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    date: {
        type: Date,
        required: true
    },
    time: {
        type: String,
        required: true
    },
    meetingPoint: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true }
    },
    routeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Route',
        default: null
    },
    category: {
        type: String,
        enum: ['Road', 'Off-road', 'Adventure'],
        required: true
    },
    maxParticipants: {
        type: Number,
        default: 20
    },
    participants: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: []
    }],
    organizer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['upcoming', 'completed', 'cancelled'],
        default: 'upcoming'
    }
}, {
    timestamps: true // Automatically adds createdAt and updatedAt
});

// Index for efficient querying
RideSchema.index({ date: 1, category: 1 });
RideSchema.index({ organizer: 1 });
RideSchema.index({ participants: 1 });

module.exports = mongoose.model('Ride', RideSchema);
