
const express = require("express");
const router = express.Router();

const authenticate = require("../../backend/middleware/authenticate");
const requireRole = require("../../backend/middleware/requireRole");
const uploadResumeMiddleware = require("../../backend/middleware/uploadResume");

const {
  uploadResume,
  getResume,
  deleteResume,
  uploadMultipleResume,
  getAllResumes,
  viewMultipleResume,
  deleteMultipleResume,
} = require("../../backend/controllers/resume.controller");

const {
  getProfile,
  updateProfile,
} = require("../../backend/controllers/profile.controller");

const {
  addEducation,
  getEducation,
  updateEducation,
  deleteEducation,
} = require("../../backend/controllers/education.controller");

const {
  addExperience,
  getExperiences,
  updateExperience,
  deleteExperience,
} = require("../../backend/controllers/experience.controller");

// =====================================
// PROFILE ROUTES
// =====================================

router.get("/", authenticate, requireRole("CANDIDATE"), getProfile);
router.put("/", authenticate, requireRole("CANDIDATE"), updateProfile);

// =====================================
// EDUCATION ROUTES
// =====================================

router.post(
  "/education",
  authenticate,
  requireRole("CANDIDATE"),
  addEducation
);

router.get(
  "/education",
  authenticate,
  requireRole("CANDIDATE"),
  getEducation
);

router.put(
  "/education/:id",
  authenticate,
  requireRole("CANDIDATE"),
  updateEducation
);

router.delete(
  "/education/:id",
  authenticate,
  requireRole("CANDIDATE"),
  deleteEducation
);

// =====================================
// EXPERIENCE ROUTES
// =====================================

router.post(
  "/experience",
  authenticate,
  requireRole("CANDIDATE"),
  addExperience
);

router.get(
  "/experience",
  authenticate,
  requireRole("CANDIDATE"),
  getExperiences
);

router.put(
  "/experience/:id",
  authenticate,
  requireRole("CANDIDATE"),
  updateExperience
);

router.delete(
  "/experience/:id",
  authenticate,
  requireRole("CANDIDATE"),
  deleteExperience
);

// =====================================
// MULTIPLE RESUME ROUTES
// =====================================

// Upload a new resume
router.post(
  "/resumes",
  authenticate,
  requireRole("CANDIDATE"),
  uploadResumeMiddleware.single("resume"),
  uploadMultipleResume
);

// Get all uploaded resumes
router.get(
  "/resumes",
  authenticate,
  requireRole("CANDIDATE"),
  getAllResumes
);

// View a selected resume
router.get(
  "/resumes/:id/view",
  authenticate,
  requireRole("CANDIDATE"),
  viewMultipleResume
);

// Delete a selected resume
router.delete(
  "/resumes/:id",
  authenticate,
  requireRole("CANDIDATE"),
  deleteMultipleResume
);

// =====================================
// LEGACY SINGLE RESUME ROUTES
// =====================================

router.post(
  "/resume",
  authenticate,
  requireRole("CANDIDATE"),
  uploadResumeMiddleware.single("resume"),
  uploadResume
);

router.get(
  "/resume",
  authenticate,
  requireRole("CANDIDATE"),
  getResume
);

router.delete(
  "/resume",
  authenticate,
  requireRole("CANDIDATE"),
  deleteResume
);

module.exports = router;
