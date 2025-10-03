const jwt = require('jsonwebtoken');

/**
 * Middleware to protect routes and attach the authenticated user to req.user
 */
const requireAuth = (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer '))
      return res.status(401).json({ message: 'Missing or malformed Authorization header' });

    const token = authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Missing token' });

    // Verify token
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    // Attach user info to request
    // Example payload: { sub: userId, email: 'ash@gmail.com', role: 'user' }
    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role || 'user' // default to 'user' if role missing
    };

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Access token expired' });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    }
    console.error('JWT verification error:', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Optional middleware to restrict route to admin only
 */
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

module.exports = { requireAuth, requireAdmin };
