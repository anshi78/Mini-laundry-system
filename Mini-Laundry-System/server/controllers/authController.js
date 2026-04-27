const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../utils/authMiddleware');
const usersDB = require('../models/userModel');

/**
 * Controller for User Signup
 */
const signup = async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password are required' });
    }

    // Check if user already exists
    const existingUser = usersDB.find(u => u.username === username);
    if (existingUser) {
        return res.status(400).json({ error: 'Username already taken' });
    }

    // Save user (In production, hash the password using bcrypt!)
    usersDB.push({ username, password });

    return res.status(201).json({ message: 'User created successfully. You can now login.' });
};

/**
 * Controller for User Login
 */
const login = async (req, res) => {
    const { username, password } = req.body;

    // Find user in DB
    const user = usersDB.find(u => u.username === username);

    if (user && user.password === password) {
        // Generate JWT token valid for 24 hours
        const token = jwt.sign({ username: user.username }, JWT_SECRET, {
            expiresIn: '24h'
        });

        return res.status(200).json({
            message: 'Login successful',
            token
        });
    }

    return res.status(401).json({ error: 'Invalid username or password' });
};

module.exports = {
    signup,
    login
};
