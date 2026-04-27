const express = require('express');
const router = express.Router();

const { login, signup } = require('../controllers/authController');
const { authenticateToken } = require('../utils/authMiddleware');

const {
  createOrder,
  getOrders,
  updateOrderStatus,
  getDashboardStats
} = require('../controllers/orderController');

// Define API routes

// POST /api/signup -> Register a new user
router.post('/signup', signup);

// POST /api/login -> Authenticate and get token
router.post('/login', login);

// Protect all internal routes below this line
router.use(authenticateToken);

// GET /api/dashboard -> Get analytics
router.get('/dashboard', getDashboardStats);

// POST /api/orders -> Create order
router.post('/orders', createOrder);

// GET /api/orders -> List orders (with filters)
router.get('/orders', getOrders);

// PATCH /api/orders/:id/status -> Update status
router.patch('/orders/:id/status', updateOrderStatus);

module.exports = router;
