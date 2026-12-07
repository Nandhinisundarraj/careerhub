const prisma = require("../lib/prisma");

// POST /api/jobs/:id/apply
// Candidate: Apply for an OPEN job
const applyForJob = async (req, res, next) => {
  try {
    const { id: jobId } = req.params;
    const { coverLetter, resumeLink } = req.body;

    if (
      typeof coverLetter !== "string" ||
      !coverLetter.trim() ||
      typeof resumeLink !== "string" ||
      !resumeLink.trim()
    ) {
      return res.status(400).json({
        message: "Cover letter and resume link are required",
      });
    }

    let parsedUrl;

    try {
      parsedUrl = new URL(resumeLink.trim());
    } catch {
      return res.status(400).json({
        message: "Please provide a valid resume URL",
      });
    }

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return res.status(400).json({
        message: "Resume link must start with HTTP or HTTPS",
      });
    }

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
        message: "This job is closed and cannot accept applications",
      });
    }

    const existingApplication = await prisma.application.findUnique({
      where: {
        jobId_candidateId: {
          jobId,
          candidateId: req.user.userId,
        },
      },
    });

    if (existingApplication) {
      return res.status(409).json({
        message: "You have already applied for this job",
      });
    }

    const application = await prisma.application.create({
      data: {
        jobId,
        candidateId: req.user.userId,
        coverLetter: coverLetter.trim(),
        resumeLink: resumeLink.trim(),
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
      message: "Application submitted successfully",
      data: application,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "You have already applied for this job",
      });
    }

    next(error);
  }
};

// GET /api/applications/my
// Candidate: Get own applications
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await prisma.application.findMany({
      where: {
        candidateId: req.user.userId,
      },
      include: {
        job: {
          include: {
            company: {
              select: {
                id: true,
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
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/applications/:id
// Candidate: Withdraw own application while APPLIED
const withdrawApplication = async (req, res, next) => {
  try {
    const { id } = req.params;

    const application = await prisma.application.findUnique({
      where: { id },
    });

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    if (application.candidateId !== req.user.userId) {
      return res.status(403).json({
        message: "You cannot withdraw another candidate's application",
      });
    }

    if (application.status !== "APPLIED") {
      return res.status(400).json({
        message: "Only applications with APPLIED status can be withdrawn",
      });
    }

    await prisma.application.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Application withdrawn successfully",
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/applications/:id/status
// Employer: Shortlist or reject applicant
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["SHORTLISTED", "REJECTED"].includes(status)) {
      return res.status(400).json({
        message: "Status must be SHORTLISTED or REJECTED",
      });
    }

    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        job: {
          include: {
            company: true,
          },
        },
      },
    });

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    if (application.job.company.ownerId !== req.user.userId) {
      return res.status(403).json({
        message: "You cannot update applicants for another employer's job",
      });
    }

    const updatedApplication = await prisma.application.update({
      where: { id },
      data: { status },
    });

    return res.status(200).json({
      success: true,
      message: `Application ${status.toLowerCase()} successfully`,
      data: updatedApplication,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  applyForJob,
  getMyApplications,
  withdrawApplication,
  updateApplicationStatus,
};
