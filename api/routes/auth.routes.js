const express = require("express");

const {
  register,
  login,
  getMe,
} = require("../../backend/controllers/auth.controller");

const authenticate = require("../../backend/middleware/authenticate");

const router = express.Router();



router.post("/register", register);

router.post("/login", login);


router.get("/me", authenticate, getMe);

module.exports = router;