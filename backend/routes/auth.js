const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { requireAuth, signAuthToken } = require('../middleware/auth');

const router = express.Router();

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    ageGroup: user.ageGroup,
    isActive: user.isActive,
    createdAt: user.createdAt,
    lastActiveAt: user.lastActiveAt,
  };
}

// Public registration is strictly for kid accounts; role from body is never trusted
router.post('/register', async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const avatar = String(req.body?.avatar || 'astronaut-blue').trim();
    const ageGroup = ['6-8', '9-11', '12-14', 'other'].includes(req.body?.ageGroup)
      ? req.body.ageGroup
      : '9-11';

    if (name.length < 2 || name.length > 40) {
      return res.status(400).json({ message: 'Name must be between 2 and 40 characters.' });
    }
    if (!email || email.length < 3 || email.length > 100) {
      return res.status(400).json({ message: 'Please provide a valid email or username.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email or username already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: 'kid',
      avatar,
      ageGroup,
      isActive: true,
      lastActiveAt: new Date(),
    });

    const token = signAuthToken(user);
    return res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Registration failed.', error: error.message });
  }
});

// Common login for both admin and kid roles
router.post('/login', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ message: 'Email/username and password are required.' });
    }

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: 'This account has been deactivated. Please contact an administrator.',
      });
    }

    const passwordMatch = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    user.lastActiveAt = new Date();
    await user.save();

    const token = signAuthToken(user);
    return res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Login failed.', error: error.message });
  }
});

router.post('/logout', (_req, res) => {
  return res.json({ message: 'Logged out successfully.' });
});

router.get('/me', requireAuth, async (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
});

module.exports = router;

