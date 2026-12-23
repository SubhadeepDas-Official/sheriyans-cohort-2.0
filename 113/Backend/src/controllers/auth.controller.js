const userModel = require('../models/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const blackListModel = require('../models/blacklist.model');
const redis = require('../config/cache');

const registerUser = async (req, res) => {
  const { username, email, password } = req.body;

  const existingUser = await userModel.findOne({
    $or: [{ email }, { username }],
  });

  if (existingUser) {
    return res.status(409).json({
      message:
        'User already exists!' +
        ' ' +
        (existingUser.email === email
          ? 'Email already in use'
          : 'Username already taken'),
    });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await userModel.create({
    username,
    email,
    password: hashedPassword,
  });

  const token = jwt.sign(
    {
      id: newUser._id,
      email: newUser.email,
      username: newUser.username,
    },
    process.env.JWT_SECRET,
    { expiresIn: '1d' },
  );

  res.cookie('user_register_token', token);

  res.status(201).json({
    message: 'User registered successfully',
    user: {
      id: newUser._id,
      email: newUser.email,
      username: newUser.username,
    },
  });
};

const loginUser = async (req, res) => {
  const { username, email, password } = req.body;

  const user = await userModel
    .findOne({
      $or: [{ email }, { username }],
    })
    .select('+password');

  if (!user) {
    return res.status(404).json({
      message: 'Invalid Credentials', //"Invalid credentials" keeps attackers from discovering which accounts exist, while real users still understand that something in their login was wrong.
    });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(400).json({
      message: 'Invalid Credentials',
    });
  }

  const token = jwt.sign(
    {
      id: user._id,
      email: user.email,
      username: user.username,
    },
    process.env.JWT_SECRET,
    { expiresIn: '1d' },
  );

  res.cookie('user_login_token', token);

  res.status(200).json({
    message: 'User logged in successfully',
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  });
};

const getMe = async (req, res) => {
  const userId = req.user.id;

  const user = await userModel.findById(userId).select('-password');

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.status(200).json({
    message: 'User fetched successfully',
    user,
  });
};

const logoutUser = async (req, res) => {
  const token = req.cookies.user_login_token;
  if (!token) {
    return res.status(401).json({
      message: 'No token found',
    });
  }

  try {
    // Set token in Redis with expiration of 1 day
    await redis.set(token, 'blacklisted', 'EX', 24 * 60 * 60);
    res.clearCookie('user_login_token');
    res.status(200).json({ message: 'User logged out successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Something went wrong' });
  }
};

module.exports = { registerUser, loginUser, getMe, logoutUser };
