
const express = require('express');
const Order = require('../models/Order');

const router = express.Router();

// CHECKOUT PAGE
router.get('/checkout', (req, res) => {
    const cart = req.session.cart || [];

    if (cart.length === 0) {
        return res.redirect('/cart');
    }

    res.render('checkout', { cart });
});

// PLACE ORDER
router.post('/place-order', async (req, res) => {
    try {
        const cart = req.session.cart || [];

        if (cart.length === 0) {
            return res.redirect('/cart');
        }

        const {
            customerName,
            email,
            phone,
            address,
            city,
            state,
            pincode,
            paymentMethod
        } = req.body;

        // CHECK CUSTOMER DETAILS
        if (
            !customerName || !email || !phone ||
            !address || !city || !state || !pincode
        ) {
            return res.status(400).send('Please fill all delivery details!');
        }

        // CHECK PAYMENT METHOD
        if (!['COD', 'UPI'].includes(paymentMethod)) {
            return res.status(400).send('Please select a valid payment method!');
        }

        // CALCULATE TOTAL
        const totalAmount = cart.reduce(
            (total, item) => total + item.price * item.quantity, 0
        );

        // EXPECTED DELIVERY DATE (5 DAYS)
        const expectedDelivery = new Date();
        expectedDelivery.setDate(expectedDelivery.getDate() + 5);

        // CREATE ORDER
        const order = new Order({
            userId: req.session.userId || undefined,

            customerName,
            email,
            phone,
            address,
            city,
            state,
            pincode,

            products: cart.map(item => ({
                productId: item.productId,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                image: item.image
            })),

            totalAmount,

            paymentMethod: paymentMethod,
            paymentStatus: 'Pending',

            orderDate: new Date(),
            expectedDelivery,
            status: 'Placed'
        });

        await order.save();

        req.session.cart = [];

        res.redirect('/orders/my-orders');

    } catch (error) {
        console.log(error);
        res.status(500).send('Unable to place order!');
    }
});

// MY ORDERS - CUSTOMER SPECIFIC
router.get('/my-orders', async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.redirect('/auth/login');
        }

        const orders = await Order.find({
            userId: req.session.userId
        }).sort({ createdAt: -1 });

        res.render('orders', { orders });

    } catch (error) {
        console.log(error);
        res.status(500).send('Unable to load orders!');
    }
});

// CANCEL ORDER
router.post('/cancel/:id', async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.redirect('/auth/login');
        }

        const order = await Order.findOne({
            _id: req.params.id,
            userId: req.session.userId
        });

        if (!order) {
            return res.status(404).send('Order not found!');
        }

        if (order.status !== 'Placed') {
            return res.status(400).send('This order cannot be cancelled!');
        }

        order.status = 'Cancelled';
        await order.save();

        res.redirect('/orders/my-orders');

    } catch (error) {
        console.log(error);
        res.status(400).send('Unable to cancel order!');
    }
});

// SINGLE ORDER DETAILS
router.get('/details/:id', async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.redirect('/auth/login');
        }

        const order = await Order.findOne({
            _id: req.params.id,
            userId: req.session.userId
        });

        if (!order) {
            return res.status(404).send('Order not found!');
        }

        res.render('order-details', { order });

    } catch (error) {
        console.log(error);
        res.status(400).send('Invalid Order ID!');
    }
});

module.exports = router;
