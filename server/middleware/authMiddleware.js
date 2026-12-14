const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');

const unauthorized = (res) =>
  res.status(401).json({ message: 'Authentication required.' });

const authMiddleware = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;
    const match =
      typeof authorization === 'string' &&
      authorization.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
      return unauthorized(res);
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error('Authentication failed: JWT_SECRET is not configured.');
      return res.status(500).json({ message: 'Unable to authenticate request.' });
    }

    const payload = jwt.verify(match[1], secret);
    const userId = payload && payload.sub;

    if (typeof userId !== 'string' || !mongoose.isValidObjectId(userId)) {
      return unauthorized(res);
    }

    const user = await User.findById(userId).select('_id name email role');
    if (!user) {
      return unauthorized(res);
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return unauthorized(res);
    }

    console.error('Authentication middleware failed:', error);
    return res.status(500).json({ message: 'Unable to authenticate request.' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }

  return res.status(403).json({ message: 'Administrator access required.' });
};

/**
 * Attaches req.user if a valid Bearer token is present; otherwise continues
 * without error so public endpoints can optionally elevate behavior for admins.
 */
const optionalAuth = async (req, res, next) => {
  const authorization = req.headers.authorization;
  const match =
    typeof authorization === 'string' &&
    authorization.match(/^Bearer\s+(\S+)$/i);

  if (!match) {
    return next();
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return next();
  }

  try {
    const payload = jwt.verify(match[1], secret);
    const userId = payload && payload.sub;
    if (typeof userId === 'string' && mongoose.isValidObjectId(userId)) {
      const user = await User.findById(userId).select('_id name email role');
      if (user) {
        req.user = {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
        };
      }
    }
  } catch {
    // Ignore invalid/expired tokens on optional auth routes
  }

  return next();
};

module.exports = { authMiddleware, adminOnly, optionalAuth };
