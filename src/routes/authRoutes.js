const express = require('express');
const router = express.Router();
const { registUser, logIn, logOut } = require('../controllers/authController.js');
const { registSchema, logInSchema } = require('../validators/authValidator.js');
const validateRequest = require('../middleware/validateRequest.js');

//Regist User
router.post('/register', validateRequest(registSchema), registUser);

//Log In
router.post('/login', validateRequest(logInSchema), logIn);

//Log Out
router.post('/logout', logOut);

module.exports = router;