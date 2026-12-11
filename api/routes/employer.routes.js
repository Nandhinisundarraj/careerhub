const express = require("express");

const{getEmployerJobs,} = require("../../backend/controllers/job.controller");

const authenticate = require("../../backend/middleware/authenticate");
const requireRole = require("../../backend/middleware/requireRole");    
const {
  getEmployerProfile,
  updateEmployerProfile,
} = require("../../backend/controllers/employerProfile.controller");
const{
    getEmployerApplicants,
} = require("../../backend/controllers/application.controller");


const router = express.Router();

router.get(
    "/profile",
    authenticate,
    requireRole("EMPLOYER"),
    getEmployerProfile
);

router.put(
    "/profile",
    authenticate,
    requireRole("EMPLOYER"),
    updateEmployerProfile
);

router.get(
    "/jobs",
    authenticate,
    requireRole("EMPLOYER"),
    getEmployerJobs
);

router.get(
    "/applicants",
    authenticate,
    requireRole("EMPLOYER"),
    getEmployerApplicants
);

module.exports = router;