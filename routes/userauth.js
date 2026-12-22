const express = require('express');
const userAuthrouter = express.Router();
const usermiddleware = require('../middleware/usermiddleware');
const { register, login, logout } = require('../controllers/usereAuthentic');

// Register
userAuthrouter.post('/register', register);

// Login
userAuthrouter.post('/login', login);

// Logout
userAuthrouter.post('/logout', usermiddleware, logout);

// Check active session
userAuthrouter.get('/check', usermiddleware, (req, res) => {
  const reply = {
    id: req.result._id,
    firstname: req.result.firstname,
    emailID: req.result.emailID,
    role: req.result.role,
  };

  return res.status(200).json({
    user: reply,
    message: 'Session is valid',
  });
});

module.exports = userAuthrouter;
