const { Router } = require('express');
const { registerUser, loginUser, getMe, logoutUser } = require('../controllers/auth.controller');
const { authenticateUser } = require('../middlewares/auth.middleware');

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/get-me', authenticateUser, getMe);
router.delete('/logout', logoutUser);

module.exports = router;