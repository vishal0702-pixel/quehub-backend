const JWT = require('jsonwebtoken');
const User = require('../models/user');
const redisclient = require('../config/redis_db');

const usermiddleware = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({ message: 'Authentication required. Please log in.' });
    }

    if (!process.env.JWT_TOKEN_KEY) {
      console.error('JWT_TOKEN_KEY is not configured');
      return res.status(500).json({ message: 'Server configuration error' });
    }

    let payload;
    try {
      payload = JWT.verify(token, process.env.JWT_TOKEN_KEY);
    } catch {
      return res.status(401).json({ message: 'Invalid or expired session. Please log in again.' });
    }

    const { _id } = payload;
    if (!_id) {
      return res.status(401).json({ message: 'Invalid token payload' });
    }

    if (redisclient.isOpen) {
      const isBlocked = await redisclient.exists(`token:${token}`);
      if (isBlocked) {
        return res.status(401).json({ message: 'Session has been logged out. Please log in again.' });
      }
    }

    const result = await User.findById(_id).select('-password');
    if (!result) {
      return res.status(401).json({ message: 'User account not found' });
    }

    req.result = result;
    next();
  } catch (err) {
    console.error('User middleware error:', err.message);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = usermiddleware;
