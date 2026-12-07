const express = require("express");

const authenticate = require("../../backend/middleware/authenticate");
const requireRole = require("../../backend/middleware/requireRole");

const router = express.Router();

// Any logged-in user
router.get("/profile", authenticate, (req, res) => {
  res.json({
    message: "Profile accessed successfully",
    user: req.user,
  });
});

// Only candidates
router.get(
  "/candidate",
  authenticate,
  requireRole("CANDIDATE"),
  (req, res) => {
    res.json({
      message: "Welcome Candidate",
    });
  }
);

// Only employers
router.get(
  "/employer",
  authenticate,
  requireRole("EMPLOYER"),
  (req, res) => {
    res.json({
      message: "Welcome Employer",
    });
  }
);

module.exports = router;