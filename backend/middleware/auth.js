const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(403).json({ error: 'No token provided' });

  try {
    const decoded = jwt.verify(token.split(' ')[1], process.env.JWT_SECRET || 'secret');
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized access' });
  }
};

const verifyAdmin = (req, res, next) => {
  // For the separate admin panel, we can check for a specific admin header or token
  const adminSecret = req.headers['x-admin-secret'];
  if (adminSecret === 'enterprise-admin-key') {
    next();
  } else {
    return res.status(403).json({ error: 'Admin access denied' });
  }
};

module.exports = { verifyToken, verifyAdmin };
