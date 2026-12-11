
const express = require("express");

const {
  register,
  login,
  verifyLoginOtp,
  getMe,
} = require("../../backend/controllers/auth.controller");

const authenticate = require("../../backend/middleware/authenticate");

const router = express.Router();

// User registration
router.post("/register", register);

// Login - validates email and password, then sends OTP
router.post("/login", login);

// Verify OTP - generates JWT after successful verification
router.post("/verify-otp", verifyLoginOtp);

// Get logged-in user
router.get("/me", authenticate, getMe);

module.exports = router;
