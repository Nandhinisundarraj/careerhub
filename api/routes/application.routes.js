const express = require("express");

const {
  applyForJob,
  getMyApplications,
  withdrawApplication,
  updateApplicationStatus,
  getApplicantProfile,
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


console.log("Application route check:", {
  authenticate: typeof authenticate,
  requireRole: typeof requireRole,
  employerRole: typeof requireRole("EMPLOYER"),
  getApplicantProfile: typeof getApplicantProfile,
});

router.get(
  "/:id/applicant",
  authenticate,
  requireRole("EMPLOYER"),
  getApplicantProfile
);

module.exports = router;
