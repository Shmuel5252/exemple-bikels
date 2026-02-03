const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    profileImage: {
        type: String,
        default: ''
    },
    bikeDetails: {
        model: { type: String, default: '' },
        year: { type: Number },
        engineSize: { type: String, default: '' },
        basePrice: { type: Number, default: 0 },
        category: {
            type: String,
            enum: ['Road', 'Off-road', 'Adventure'],
            default: 'Road'
        }
    },
    whatsappNumber: {
        type: String,
        default: ''
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('User', UserSchema);
