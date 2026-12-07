const express = require("express");

const{getEmployerJobs,} = require("../../backend/controllers/job.controller");

const authenticate = require("../../backend/middleware/authenticate");
const requireRole = require("../../backend/middleware/requireRole");    

const router = express.Router();

router.get(
    "/jobs",
    authenticate,
    requireRole("EMPLOYER"),
    getEmployerJobs
);

module.exports = router;