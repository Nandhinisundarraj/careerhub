const express = require("express");

const {
  applyForJob,
  getMyApplications,
  withdrawApplication,
  updateApplicationStatus,
} = require("../../backend/controllers/application.controller");

const authenticate = require("../../backend/middleware/authenticate");
const requireRole = require("../../backend/middleware/requireRole");

const router = express.Router();

// Candidate routes
router.get(
  "/my",
  authenticate,
  requireRole("CANDIDATE"),
  getMyApplications
);

router.delete(
  "/:id",
  authenticate,
  requireRole("CANDIDATE"),
  withdrawApplication
);

// Employer route
router.patch(
  "/:id/status",
  authenticate,
  requireRole("EMPLOYER"),
  updateApplicationStatus
);

module.exports = router;
