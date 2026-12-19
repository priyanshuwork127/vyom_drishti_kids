const jwt = require('jsonwebtoken');
const User = require('../models/User');

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET is missing or too weak.');
  }

  return secret;
}

function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    getJwtSecret(),
    { expiresIn: '7d' }
  );
}

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : null;

    if (!token) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    const decoded = jwt.verify(token, getJwtSecret(), {
  algorithms: ['HS256'],
});
    const user = await User.findById(decoded.sub);

    if (!user) {
      return res.status(401).json({ message: 'User account not found.' });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: 'This account is currently deactivated. Please contact an administrator.',
      });
    }

    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session token.' });
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Access denied: you do not have permission for this resource.',
      });
    }
    return next();
  };
}

module.exports = {
  signAuthToken,
  requireAuth,
  requireRole,
};

