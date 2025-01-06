const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validateUser } = require('../middleware/validate');

router.post('/register', validateUser, authController.register);
router.post('/login', validateUser, authController.login);

module.exports = router;
