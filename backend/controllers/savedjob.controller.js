
const prisma = require("../lib/prisma");

// Save a job
const saveJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const candidateId = req.user.userId;

    // Check whether job exists
    const job = await prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    if (job.status !== "OPEN") {
      return res.status(400).json({
        message: "This job is no longer available",
      });
    }

    // Check whether already saved
    const existingSavedJob = await prisma.savedJob.findUnique({
      where: {
        candidateId_jobId: {
          candidateId,
          jobId,
        },
      },
    });

    if (existingSavedJob) {
      return res.status(409).json({
        message: "Job already saved",
      });
    }

    const savedJob = await prisma.savedJob.create({
      data: {
        candidateId,
        jobId,
      },
      include: {
        job: {
          include: {
            company: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Job saved successfully",
      data: savedJob,
    });
  } catch (error) {
    console.error("Save job error:", error);

    return res.status(500).json({
      message: "Unable to save job",
    });
  }
};

// Get candidate's saved jobs
const getSavedJobs = async (req, res) => {
  try {
    const candidateId = req.user.userId;

    const savedJobs = await prisma.savedJob.findMany({
      where: {
        candidateId,
      },
      include: {
        job: {
          include: {
            company: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      count: savedJobs.length,
      data: savedJobs,
    });
  } catch (error) {
    console.error("Get saved jobs error:", error);

    return res.status(500).json({
      message: "Unable to fetch saved jobs",
    });
  }
};

// Remove a saved job
const removeSavedJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const candidateId = req.user.userId;

    const result = await prisma.savedJob.deleteMany({
      where: {
        candidateId,
        jobId,
      },
    });

    if (result.count === 0) {
      return res.status(404).json({
        message: "Saved job not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Job removed from saved jobs",
    });
  } catch (error) {
    console.error("Remove saved job error:", error);

    return res.status(500).json({
      message: "Unable to remove saved job",
    });
  }
};

module.exports = {
  saveJob,
  getSavedJobs,
  removeSavedJob,
};
