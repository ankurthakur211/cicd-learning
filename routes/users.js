var express = require('express');
var router = express.Router();

const upload = require('../middleware/upload'); // multer
const auth = require('../middleware/auth');
const userController = require('../controllers/userController');

// Test route (optional)
router.get('/', function (req, res) {
  res.send('User API working');
});

// Register user
router.post(
  '/register',
  upload.single('image'), // field name = image
  userController.register
);

// Login user
router.post('/login', userController.login);

// Get profile (Protected)
router.get('/profile', auth, userController.getProfile);

module.exports = router;