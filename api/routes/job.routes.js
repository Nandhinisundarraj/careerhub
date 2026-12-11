
const express = require("express");


const {
  getAllJobs,
  getJobByIdOrSlug,
  createJob,
  updateJob,
  updateJobStatus,
  deleteJob,
  getEmployerJobs,
  getJobApplications,
} = require("../../backend/controllers/job.controller");
const {
  applyForJob,
} = require("../../backend/controllers/application.controller");

const authenticate = require("../../backend/middleware/authenticate");
const requireRole = require("../../backend/middleware/requireRole");

const router = express.Router();

console.log("Job controller:", {
  getAllJobs: typeof getAllJobs,
  getJobByIdOrSlug: typeof getJobByIdOrSlug,
  createJob: typeof createJob,
  updateJob: typeof updateJob,
  updateJobStatus: typeof updateJobStatus,
  deleteJob: typeof deleteJob,
  getEmployerJobs: typeof getEmployerJobs,
  getJobApplications: typeof getJobApplications,
});

console.log("Application controller:", {
  applyForJob: typeof applyForJob,
});

// Public routes
router.get("/", getAllJobs);
router.get(
    "/employer/my-jobs",
    authenticate,
    requireRole("EMPLOYER"),
    getEmployerJobs
);
router.get("/:idOrSlug", getJobByIdOrSlug);

// Employer routes
router.post(
  "/",
  authenticate,
  requireRole("EMPLOYER"),
  createJob
);

router.put(
  "/:id",
  authenticate,
  requireRole("EMPLOYER"),
  updateJob
);

router.patch(
  "/:id/status",
  authenticate,
  requireRole("EMPLOYER"),
  updateJobStatus
);

router.delete(
  "/:id",
  authenticate,
  requireRole("EMPLOYER"),
  deleteJob
);

router.get(
  "/:id/applications",
  authenticate,
  requireRole("EMPLOYER"),
  getJobApplications
);

router.post(
  "/:id/apply",
  authenticate,
  requireRole("CANDIDATE"),
  applyForJob
);

module.exports = router;
