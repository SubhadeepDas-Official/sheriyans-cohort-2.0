const jwt = require('jsonwebtoken');

const authenticateUser = async(req, res, next) => {
  const token = req.cookies.user_login_token;

  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  //check if the token is blacklisted so that user cannot access the routes after logout/banned/without permission
  const isTokenBlacklisted = await blackListModel.findOne({ token });
  if (!isTokenBlacklisted) {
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