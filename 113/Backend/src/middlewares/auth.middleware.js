const jwt = require('jsonwebtoken');
const redis = require('../config/cache');

const authenticateUser = async(req, res, next) => {
  const token = req.cookies.user_login_token;

  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  // Check if the token is blacklisted in Redis
  const isTokenBlacklisted = await redis.get(token);
  
  if (isTokenBlacklisted === 'blacklisted') {
    return res.status(401).json({ message: 'Invalid token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = { authenticateUser };