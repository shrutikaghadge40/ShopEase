
require('dotenv').config();

const mongoose = require('mongoose');
const Product = require('./models/Product');

const products = [
    {
        name: 'Wireless Headphones',
        description: 'Premium quality wireless headphones.',
        price: 1499,
        category: 'Electronics',
        stock: 15,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'
    },
    {
        name: 'Smart Watch',
        description: 'Stylish smartwatch with fitness features.',
        price: 2499,
        category: 'Electronics',
        stock: 10,
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'
    },
    {
        name: 'Casual T-Shirt',
        description: 'Comfortable cotton t-shirt.',
        price: 599,
        category: 'Fashion',
        stock: 20,
        image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400'
    },
    {
        name: 'Running Shoes',
        description: 'Comfortable sports running shoes.',
        price: 1799,
        category: 'Fashion',
        stock: 12,
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400'
    },
    {
        name: 'Backpack',
        description: 'Stylish backpack for college students.',
        price: 999,
        category: 'Accessories',
        stock: 18,
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400'
    },
    {
        name: 'Bluetooth Speaker',
        description: 'Portable Bluetooth speaker.',
        price: 1299,
        category: 'Electronics',
        stock: 8,
        image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400'
    }
];

async function seedDatabase() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        await Product.deleteMany({});
        await Product.insertMany(products);

        console.log('Products Added Successfully!');

    } catch (error) {
        console.log(error);
    } finally {
        await mongoose.disconnect();
    }
}

seedDatabase();
