const express = require('express');
const app = express();
const path = require('path');
const bodyParser = require('body-parser');

// Middleware
app.use(express.static(path.join(__dirname)));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Mock database for products
const products = [
    { id: 1, name: 'Tranquil Maxi Dress', category: 'dresses', price: 189.99, image: '/path/to/image1.jpg' },
    { id: 2, name: 'Peaceful Blouse', category: 'tops', price: 79.99, image: '/path/to/image2.jpg' },
    { id: 3, name: 'Calming Skirt', category: 'bottoms', price: 109.99, image: '/path/to/image3.jpg' },
    { id: 4, name: 'Serenity Top', category: 'tops', price: 69.99, image: '/path/to/image4.jpg' },
    { id: 5, name: 'Zen Pants', category: 'bottoms', price: 139.99, image: '/path/to/image5.jpg' },
    { id: 6, name: 'Harmony Scarf', category: 'accessories', price: 49.99, image: '/path/to/image6.jpg' }
];

// Mock database for users and cart (in a real app, use a database)
let users = [];
let carts = [];

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// API endpoint to get products
app.get('/api/products', (req, res) => {
    res.json(products);
});

// API endpoint to get products by category
app.get('/api/products/:category', (req, res) => {
    const category = req.params.category;
    if (category === 'all') {
        res.json(products);
    } else {
        const filteredProducts = products.filter(product => product.category === category);
        res.json(filteredProducts);
    }
});

// API endpoint for user registration
app.post('/api/register', (req, res) => {
    const { email, password, name } = req.body;
    // Check if user already exists
    const existingUser = users.find(user => user.email === email);
    if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
    }
    const newUser = { id: Date.now(), email, password, name };
    users.push(newUser);
    res.status(201).json({ message: 'User registered successfully', user: newUser });
});

// API endpoint for user login
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
        res.json({ message: 'Login successful', user });
    } else {
        res.status(401).json({ message: 'Invalid credentials' });
    }
});

// API endpoint for adding to cart
app.post('/api/cart/add', (req, res) => {
    const { userId, productId, quantity } = req.body;
    let userCart = carts.find(cart => cart.userId === userId);
    if (!userCart) {
        userCart = { userId, items: [] };
        carts.push(userCart);
    }
    const existingItem = userCart.items.find(item => item.productId === productId);
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        userCart.items.push({ productId, quantity });
    }
    res.json({ message: 'Item added to cart', cart: userCart });
});

// API endpoint for getting cart
app.get('/api/cart/:userId', (req, res) => {
    const userId = parseInt(req.params.userId);
    const userCart = carts.find(cart => cart.userId === userId);
    if (userCart) {
        // Populate cart items with product details
        const populatedCart = userCart.items.map(item => {
            const product = products.find(p => p.id === item.productId);
            return { ...item, product };
        });
        res.json({ cart: populatedCart });
    } else {
        res.json({ cart: [] });
    }
});

// API endpoint for removing from cart
app.post('/api/cart/remove', (req, res) => {
    const { userId, productId } = req.body;
    const userCart = carts.find(cart => cart.userId === userId);
    if (userCart) {
        userCart.items = userCart.items.filter(item => item.productId !== productId);
        res.json({ message: 'Item removed from cart', cart: userCart });
    } else {
        res.status(404).json({ message: 'Cart not found' });
    }
});

// API endpoint for checkout
app.post('/api/checkout', (req, res) => {
    const { userId } = req.body;
    // In a real app, integrate with payment gateway here
    const userCart = carts.find(cart => cart.userId === userId);
    if (userCart && userCart.items.length > 0) {
        // Simulate order processing
        userCart.items = []; // Clear cart after checkout
        res.json({ message: 'Checkout successful', orderId: Date.now() });
    } else {
        res.status(400).json({ message: 'Cart is empty' });
    }
});

// API endpoint for submitting contact form
app.post('/api/contact', (req, res) => {
    const { name, email, message } = req.body;
    // In a real app, send email or save to database
    console.log(`New contact message from ${name} (${email}): ${message}`);
    res.json({ message: 'Thank you for your message! We will get back to you soon.' });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Serenité e-commerce server running on port ${PORT}`);
});