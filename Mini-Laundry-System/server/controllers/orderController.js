const ordersDB = require('../models/orderModel');
const { generateOrderId, calculateTotalBill, getEstimatedDeliveryDate } = require('../utils/helpers');

// Valid status transitions to ensure we don't jump from RECEIVED to DELIVERED randomly
const validStatuses = ['RECEIVED', 'PROCESSING', 'READY', 'DELIVERED'];

/**
 * CREATE ORDER
 * @route POST /api/orders
 */
const createOrder = async (req, res) => {
  try {
    const { customerName, phoneNumber, garments } = req.body;

    // Basic validation
    if (!customerName || !phoneNumber || !garments || !Array.isArray(garments) || garments.length === 0) {
      return res.status(400).json({ error: 'Missing required fields or empty garments list.' });
    }

    const orderId = generateOrderId();
    const totalBill = calculateTotalBill(garments);
    const estimatedDeliveryDate = getEstimatedDeliveryDate();

    // Create the new order object
    const newOrder = {
      id: orderId, // frontend/client facing ID
      customerName,
      phoneNumber,
      garments,
      totalBill,
      status: 'RECEIVED',
      estimatedDeliveryDate,
      createdAt: new Date().toISOString()
    };

    // Save to in-memory DB
    ordersDB.push(newOrder);

    // Return success response
    res.status(201).json({
      message: 'Order created successfully',
      order: newOrder
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create order', details: error.message });
  }
};

/**
 * GET ALL ORDERS (with optional filters)
 * @route GET /api/orders
 */
const getOrders = async (req, res) => {
  try {
    const { status, customerName, phoneNumber } = req.query;
    
    let filteredOrders = [...ordersDB];

    // Apply filtering logic if query params exist
    if (status) {
      filteredOrders = filteredOrders.filter(order => order.status === status.toUpperCase());
    }
    if (customerName) {
      filteredOrders = filteredOrders.filter(order => 
        order.customerName.toLowerCase().includes(customerName.toLowerCase())
      );
    }
    if (phoneNumber) {
      filteredOrders = filteredOrders.filter(order => order.phoneNumber.includes(phoneNumber));
    }

    res.status(200).json({
      count: filteredOrders.length,
      orders: filteredOrders
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders', details: error.message });
  }
};

/**
 * UPDATE ORDER STATUS
 * @route PATCH /api/orders/:id/status
 */
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Must be RECEIVED, PROCESSING, READY, or DELIVERED.' });
    }

    // Find the order
    const orderIndex = ordersDB.findIndex(order => order.id === id);

    if (orderIndex === -1) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const currentOrder = ordersDB[orderIndex];

    // Prevent going backwards in status (optional logic, kept simple here by just preventing out of bounds)
    const currentIndex = validStatuses.indexOf(currentOrder.status);
    const newIndex = validStatuses.indexOf(status);

    if (newIndex < currentIndex) {
      return res.status(400).json({ error: 'Cannot move order status backwards.' });
    }

    // Update status
    ordersDB[orderIndex].status = status;

    res.status(200).json({
      message: 'Order status updated successfully',
      order: ordersDB[orderIndex]
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update order status', details: error.message });
  }
};

/**
 * GET DASHBOARD ANALYTICS
 * @route GET /api/dashboard
 */
const getDashboardStats = async (req, res) => {
  try {
    const totalOrders = ordersDB.length;
    let totalRevenue = 0;
    
    // Status counts
    const statusCounts = {
      RECEIVED: 0,
      PROCESSING: 0,
      READY: 0,
      DELIVERED: 0
    };

    ordersDB.forEach(order => {
      totalRevenue += order.totalBill;
      if (statusCounts[order.status] !== undefined) {
        statusCounts[order.status]++;
      }
    });

    res.status(200).json({
      totalOrders,
      totalRevenue,
      statusCounts
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard stats', details: error.message });
  }
};

module.exports = {
  createOrder,
  getOrders,
  updateOrderStatus,
  getDashboardStats
};
