
const express = require('express');
const Product = require('../models/Product');
const Order = require('../models/Order');

const router = express.Router();

// ADMIN LOGIN PAGE
router.get('/login', (req, res) => {
    res.render('admin-login');
});

// ADMIN LOGIN
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (email === 'admin@gmail.com' && password === 'admin123') {
        req.session.isAdmin = true;
        return res.redirect('/admin/dashboard');
    }

    res.send('Invalid Admin Email or Password!');
});

// ADMIN AUTHENTICATION
function adminAuth(req, res, next) {
    if (req.session.isAdmin) {
        return next();
    }

    res.redirect('/admin/login');
}

// ADMIN DASHBOARD
router.get('/dashboard', adminAuth, async (req, res) => {
    try {
        const [products, orders] = await Promise.all([
            Product.find().sort({ createdAt: -1 }),
            Order.find().sort({ createdAt: -1 })
        ]);

        const totalProducts = products.length;
        const totalOrders = orders.length;

        const totalRevenue = orders
            .filter(order => order.status !== 'Cancelled')
            .reduce((sum, order) => sum + (Number(order.totalAmount) || 0), 0);

        const pendingOrders = orders.filter(order =>
            ['Placed', 'Shipped'].includes(order.status || 'Placed')
        ).length;

        // Latest 5 orders for dashboard
        const recentOrders = orders.slice(0, 5);

        res.render('admin-dashboard', {
            products,
            orders,
            recentOrders,
            totalProducts,
            totalOrders,
            totalRevenue,
            pendingOrders
        });

    } catch (error) {
        console.log('Dashboard Error:', error);
        res.status(500).send('Unable to load Admin Dashboard!');
    }
});

// ADD PRODUCT PAGE
router.get('/add-product', adminAuth, (req, res) => {
    res.render('add-product');
});

// SAVE NEW PRODUCT
router.post('/add-product', adminAuth, async (req, res) => {
    try {
        const { name, description, price, image, category, stock } = req.body;

        await Product.create({
            name,
            description,
            price: Number(price),
            image,
            category,
            stock: Number(stock)
        });

        res.redirect('/admin/dashboard');

    } catch (error) {
        console.log(error);
        res.status(500).send('Product could not be added');
    }
});

// EDIT PRODUCT PAGE
router.get('/edit-product/:id', adminAuth, async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).send('Product not found');
        }

        res.render('edit-product', { product });

    } catch (error) {
        console.log(error);
        res.status(400).send('Invalid Product ID');
    }
});

// UPDATE PRODUCT
router.post('/edit-product/:id', adminAuth, async (req, res) => {
    try {
        const { name, description, price, image, category, stock } = req.body;

        await Product.findByIdAndUpdate(req.params.id, {
            name,
            description,
            price: Number(price),
            image,
            category,
            stock: Number(stock)
        });

        res.redirect('/admin/dashboard');

    } catch (error) {
        console.log(error);
        res.status(500).send('Product could not be updated');
    }
});

// DELETE PRODUCT
router.post('/delete-product/:id', adminAuth, async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.redirect('/admin/dashboard');

    } catch (error) {
        console.log(error);
        res.status(500).send('Product could not be deleted');
    }
});

// ADMIN ORDER MANAGEMENT

// VIEW ALL ORDERS
router.get('/orders', adminAuth, async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });

        res.render('admin-orders', { orders });

    } catch (error) {
        console.log(error);
        res.status(500).send('Unable to load orders');
    }
});

// UPDATE ORDER STATUS
router.post('/update-order-status/:id', adminAuth, async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            'Placed',
            'Shipped',
            'Delivered',
            'Cancelled'
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).send('Invalid order status');
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!order) {
            return res.status(404).send('Order not found');
        }

        res.redirect('/admin/orders');

    } catch (error) {
        console.log(error);
        res.status(500).send('Unable to update order status');
    }
});

// ADMIN LOGOUT
router.get('/logout', adminAuth, (req, res) => {
    req.session.isAdmin = false;
    res.redirect('/admin/login');
});

module.exports = router;
