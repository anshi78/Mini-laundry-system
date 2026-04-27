/**
 * In-Memory Data Store for Orders
 * 
 * For this simple version, we use an array. If the server restarts, data is lost.
 * 
 * --- BONUS: MongoDB Instructions ---
 * To convert this to MongoDB using Mongoose:
 * 1. Install Mongoose: `npm install mongoose`
 * 2. Connect to DB in server.js: `mongoose.connect('mongodb://localhost:27017/laundry')`
 * 3. Define schema here:
 * 
 * const mongoose = require('mongoose');
 * const orderSchema = new mongoose.Schema({
 *   orderId: { type: String, required: true, unique: true },
 *   customerName: { type: String, required: true },
 *   phoneNumber: { type: String, required: true },
 *   garments: [{ garmentType: String, quantity: Number }],
 *   totalBill: { type: Number, required: true },
 *   status: { type: String, default: 'RECEIVED' },
 *   estimatedDeliveryDate: { type: Date }
 * }, { timestamps: true });
 * 
 * module.exports = mongoose.model('Order', orderSchema);
 */

const ordersDB = [];

module.exports = ordersDB;
