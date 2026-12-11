
const express = require("express");
const router = express.Router();

const authenticate = require("../../backend/middleware/authenticate");
const requireRole = require("../../backend/middleware/requireRole");
const uploadResumeMiddleware = require("../../backend/middleware/uploadResume");

const {
  uploadResume,
  getResume,
  deleteResume,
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
// Profile routes
router.get("/", authenticate, requireRole("CANDIDATE"), getProfile);
router.put("/", authenticate, requireRole("CANDIDATE"), updateProfile);

// Education routes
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

// Experience routes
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

// Resume routes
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
