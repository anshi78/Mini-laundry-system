/**
 * In-Memory Data Store for Users
 * 
 * For this simple version, we use an array. If the server restarts, data is lost.
 */
const usersDB = [];

// You can optionally create an initial admin user here
// usersDB.push({ username: 'admin', password: 'password123' });

module.exports = usersDB;
