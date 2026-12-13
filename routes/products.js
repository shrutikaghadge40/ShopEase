
const express = require('express');
const Product = require('../models/Product');
const router = express.Router();

// HOME PAGE + SEARCH + RECOMMENDATIONS
router.get('/', async (req, res) => {
    try {
        const search = (req.query.search || '').trim();

        let filter = {};

        if (search) {
            filter = {
                $or: [
                    { name: { $regex: search, $options: 'i' } },
                    { description: { $regex: search, $options: 'i' } },
                    { category: { $regex: search, $options: 'i' } }
                ]
            };
        }

        const products = await Product.find(filter).sort({ createdAt: -1 });

        const cart = req.session.cart || [];
        const category = cart.length > 0
            ? cart[0].category
            : (products.length > 0 ? products[0].category : null);

        
let recommended = [];
let todayPicks = [];

// Search केलेले नसेल तरच Recommendations दाखवायच्या
if (!search) {

    if (category) {
        recommended = await Product.find({
            category: category,
            stock: { $gt: 0 }
        }).limit(4);
    }

    todayPicks = await Product.find({
        stock: { $gt: 0 }
    }).sort({ createdAt: -1 }).limit(4);
}


        res.render('home', {
            products,
            recommended,
            todayPicks,
            search
        });

    } catch (error) {
        console.log(error);
        res.status(500).send('Unable to load homepage');
    }
});

// PRODUCT DETAILS PAGE
router.get('/product/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).send('Product not found');
        }

        res.render('product', { product });

    } catch (error) {
        console.log(error);
        res.status(400).send('Invalid product ID');
    }
});

// ADD TO CART
router.post('/cart/add/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).send('Product not found');
        }

        if (product.stock <= 0) {
            return res.send('Product is out of stock');
        }

        const cart = req.session.cart || [];

        const existingItem = cart.find(
            item => item.productId === product._id.toString()
        );

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                productId: product._id.toString(),
                name: product.name,
                price: product.price,
                image: product.image,
                category: product.category,
                quantity: 1
            });
        }

        req.session.cart = cart;
        res.redirect('/cart');

    } catch (error) {
        console.log(error);
        res.status(500).send('Unable to add product to cart');
    }
});

// CART PAGE
router.get('/cart', (req, res) => {
    res.render('cart', {
        cart: req.session.cart || []
    });
});

// UPDATE CART QUANTITY
router.post('/cart/update/:id', (req, res) => {
    const quantity = parseInt(req.body.quantity);
    const cart = req.session.cart || [];

    const item = cart.find(
        item => item.productId === req.params.id
    );

    if (item && Number.isInteger(quantity) && quantity >= 1) {
        item.quantity = quantity;
    }

    req.session.cart = cart;
    res.redirect('/cart');
});

// REMOVE FROM CART
router.post('/cart/remove/:id', (req, res) => {
    req.session.cart = (req.session.cart || []).filter(
        item => item.productId !== req.params.id
    );

    res.redirect('/cart');
});

module.exports = router;
