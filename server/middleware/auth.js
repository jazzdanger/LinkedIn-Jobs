const jwt = require('jsonwebtoken');
const User = require('../models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'linkedin-jobs-ux-dev-secret-key-2026';

function signToken(userId) {
  return jwt.sign({ userId: String(userId) }, JWT_SECRET, { expiresIn: '7d' });
}

async function resolveUser(req, res, next) {
  try {
    let token = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    } else if (req.query && req.query.token) {
      // Useful for EventSource SSE auth where custom headers aren't supported
      token = req.query.token;
    }

    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await User.findById(decoded.userId);
      if (!user) {
        return res.status(401).json({ message: 'User session invalid' });
      }
      req.user = user;
      return next();
    }

    return res.status(401).json({ message: 'Authentication required' });
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

async function optionalUser(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const decoded = jwt.verify(authHeader.slice(7), JWT_SECRET);
      const user = await User.findById(decoded.userId);
      if (user) req.user = user;
    }
    next();
  } catch {
    next();
  }
}

module.exports = {
  signToken,
  resolveUser,
  optionalUser
};
