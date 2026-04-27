const priceList = require('../config/prices');

/**
 * Utility functions for the Mini Laundry Order Management System
 */

// Generate a random, unique Order ID
const generateOrderId = () => {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const randomChars = Array.from({ length: 3 }, () => letters[Math.floor(Math.random() * letters.length)]).join('');
  const randomNumbers = Math.floor(1000 + Math.random() * 9000); // 4 digit number
  return `ORD-${randomChars}-${randomNumbers}`;
};

// Calculate the total bill based on garments and predefined prices
const calculateTotalBill = (garments) => {
  let total = 0;
  if (!Array.isArray(garments)) return total;

  garments.forEach(item => {
    // Determine the price or default to 0 if type not found
    const unitPrice = priceList[item.garmentType] || 0;
    const qty = parseInt(item.quantity) || 0;
    total += unitPrice * qty;
  });

  return total;
};

// Calculate estimated delivery date (e.g., 3 days from now)
const getEstimatedDeliveryDate = () => {
  const currentDate = new Date();
  currentDate.setDate(currentDate.getDate() + 3); // 3 days turnaround time
  return currentDate.toISOString();
};

module.exports = {
  generateOrderId,
  calculateTotalBill,
  getEstimatedDeliveryDate
};
