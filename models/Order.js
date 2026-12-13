
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },

    customerName: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true
    },

    phone: {
        type: String,
        required: true
    },

    address: {
        type: String,
        required: true
    },

    city: {
        type: String,
        required: true
    },

    state: {
        type: String,
        required: true
    },

    pincode: {
        type: String,
        required: true
    },

    products: [{
        productId: String,
        name: String,
        price: Number,
        quantity: Number,
        image: String
    }],

    totalAmount: Number,

    paymentMethod: {
        type: String,
        enum: ['COD', 'UPI'],
        default: 'COD'
    },

    paymentStatus: {
        type: String,
        enum: ['Pending', 'Paid', 'Failed'],
        default: 'Pending'
    },

    orderDate: {
        type: Date,
        default: Date.now
    },

    expectedDelivery: {
        type: Date
    },

    status: {
        type: String,
        default: 'Placed'
    }

}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
