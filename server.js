
require('dotenv').config();

const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();

// EJS View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
const connectDB = require('./config/db');



app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: process.env.SESSION_SECRET || 'my_ecommerce_secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Initialize Cart
app.use((req, res, next) => {
    if (!req.session.cart) {
        req.session.cart = [];
    }
    next();
});

app.use(express.static(path.join(__dirname, 'public')));

app.use('/', require('./routes/products'));
app.use('/auth', require('./routes/auth'));
app.use('/orders', require('./routes/orders'));
app.use('/admin', require('./routes/admin'));
const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await connectDB();
app.use('/', require('./routes/products'));
        app.listen(PORT, () => {
            console.log('MongoDB Connected Successfully!');
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('Server Error:', error.message);
        process.exit(1);
    }
}

startServer();
