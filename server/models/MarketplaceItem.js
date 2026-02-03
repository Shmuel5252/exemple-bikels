const mongoose = require('mongoose');

const MarketplaceItemSchema = new mongoose.Schema({
    title: { type: String, required: true },
    price: { type: Number, required: true },
    description: { type: String, default: '' },
    category: {
        type: String,
        required: true,
        enum: ['Motorcycles', 'Helmets', 'Jackets', 'Parts', 'Bikes', 'Gear', 'Other'],
        default: 'Other'
    },
    image: { type: String, default: '' },
    seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('MarketplaceItem', MarketplaceItemSchema);
