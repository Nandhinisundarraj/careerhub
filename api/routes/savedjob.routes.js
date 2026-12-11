
const express = require("express");
const router = express.Router();

const authenticate = require("../../backend/middleware/authenticate");
const {
  saveJob,
  getSavedJobs,
  removeSavedJob,
} = require("../../backend/controllers/savedjob.controller");

// All routes require authentication
// All routes require authentication
router.use(authenticate);

// Only candidates can access saved jobs
router.use((req, res, next) => {
  if (req.user.role !== "CANDIDATE") {
    return res.status(403).json({
      message: "Only candidates can manage saved jobs",
    });
  }

  next();
});

// Saved Jobs Routes
router.post("/:jobId", saveJob);
router.get("/", getSavedJobs);
router.delete("/:jobId", removeSavedJob);

module.exports = router;