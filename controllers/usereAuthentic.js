const path = require('path');
const User = require('../models/user');
const validate = require('../utils/valitor');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const redisclient = require('../config/redis_db');

const isProduction = () =>
  process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';

const getCookieOptions = () => ({
  maxAge: 60 * 60 * 1000,
  httpOnly: true,
  secure: isProduction(),
  sameSite: isProduction() ? 'none' : 'lax',
  path: '/',
});

const getClearCookieOptions = () => ({
  httpOnly: true,
  secure: isProduction(),
  sameSite: isProduction() ? 'none' : 'lax',
  path: '/',
});

const formatUser = (user) => ({
  id: user._id,
  firstname: user.firstname,
  emailID: user.emailID,
  role: user.role,
});

const register = async (req, res) => {
  try {
    validate(req.body);

    const firstname = req.body.firstname.trim();
    const emailID = req.body.emailID.trim().toLowerCase();
    const password = req.body.password;

    const existingUser = await User.findOne({ emailID });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    if (!process.env.JWT_TOKEN_KEY) {
      return res.status(500).json({ message: 'Server configuration error' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstname,
      emailID,
      password: hashedPassword,
      role: 'user',
    });

    const token = jwt.sign(
      { _id: user._id, emailID: user.emailID, role: user.role },
      process.env.JWT_TOKEN_KEY,
      { expiresIn: '1h' }
    );

    res.cookie('token', token, getCookieOptions());

    return res.status(201).json({
      user: formatUser(user),
      message: 'Registered successfully',
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }
    return res.status(400).json({ message: err.message || 'Registration failed' });
  }
};

const login = async (req, res) => {
  try {
    const rawEmail = req.body?.emailID;
    const password = req.body?.password;

    if (!rawEmail || !password || typeof rawEmail !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const emailID = rawEmail.trim().toLowerCase();

    const user = await User.findOne({ emailID });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (!process.env.JWT_TOKEN_KEY) {
      return res.status(500).json({ message: 'Server configuration error' });
    }

    const token = jwt.sign(
      { _id: user._id, emailID: user.emailID, role: user.role },
      process.env.JWT_TOKEN_KEY,
      { expiresIn: '1h' }
    );

    res.cookie('token', token, getCookieOptions());

    return res.status(200).json({
      user: formatUser(user),
      message: 'Login successful',
    });
  } catch (err) {
    console.error('Login error:', err.message);
    return res.status(500).json({ message: 'Unable to log in. Please try again.' });
  }
};

const logout = async (req, res) => {
  try {
    const token = req.cookies?.token;

    if (token && redisclient.isOpen) {
      const payload = jwt.decode(token);
      if (payload && payload.exp && payload.exp > Math.floor(Date.now() / 1000)) {
        await redisclient.set(`token:${token}`, 'blocked');
        await redisclient.expireAt(`token:${token}`, payload.exp);
      }
    }

    res.clearCookie('token', getClearCookieOptions());
    return res.status(200).json({ message: 'Logged out successfully' });
  } catch (err) {
    console.error('Logout error:', err.message);
    res.clearCookie('token', getClearCookieOptions());
    return res.status(200).json({ message: 'Logged out successfully' });
  }
};

module.exports = { register, login, logout };
