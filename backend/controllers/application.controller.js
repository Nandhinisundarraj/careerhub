
const prisma = require("../lib/prisma");
const sendEmail = require("../utils/email");
const cloudinary = require("../config/cloudinary");

// Send email without interrupting the API if email delivery fails
const sendNotificationEmail = async (emailData) => {
  try {
    await sendEmail(emailData);
  } catch (error) {
    console.error("Notification email failed:", error.message);
  }
};

// Generate a temporary signed URL for an authenticated Cloudinary PDF
const generateApplicantResumeUrl = (publicId) => {
  if (!publicId) return null;

  return cloudinary.utils.private_download_url(publicId, "pdf", {
    resource_type: "raw",
    type: "authenticated",
    expires_at: Math.floor(Date.now() / 1000) + 300,
    attachment: false,
  });
};

// POST /api/jobs/:id/apply
// Candidate: Apply for an OPEN job
const applyForJob = async (req, res, next) => {
  try {
    const { id: jobId } = req.params;
    const { coverLetter, resumeId } = req.body;

    if (
      typeof coverLetter !== "string" ||
      !coverLetter.trim() ||
      typeof resumeId !== "string" ||
      !resumeId.trim()
    ) {
      return res.status(400).json({
        message: "Cover letter and resume selection are required",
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

    // Verify selected resume belongs to this candidate
    const resume = await prisma.resume.findFirst({
      where: {
        id: resumeId,
        candidateId: req.user.userId,
      },
    });

    if (!resume) {
      return res.status(404).json({
        message: "Selected resume not found. Please choose a valid resume.",
      });
    }

    // Save the selected resume details with the application
    const application = await prisma.application.create({
      data: {
        jobId,
        candidateId: req.user.userId,
        coverLetter: coverLetter.trim(),
        resumeLink: resume.resumeUrl,
        resumePublicId: resume.publicId,
        resumeName: resume.name,
      },
      include: {
        candidate: {
          select: {
            name: true,
            email: true,
          },
        },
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

    // Send application confirmation email to candidate
    await sendNotificationEmail({
      to: application.candidate.email,
      subject: "Application Submitted Successfully - CareerHub",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <h2>Hello ${application.candidate.name || "Candidate"},</h2>
          <p>Your job application has been submitted successfully!</p>
          <h3>Application Details</h3>
          <p><strong>Job Title:</strong> ${application.job.title}</p>
          <p><strong>Company:</strong> ${application.job.company.name}</p>
          <p><strong>Resume:</strong> ${application.resumeName}</p>
          <p><strong>Application Status:</strong> Applied</p>
          <p>
            Thank you for applying through CareerHub.
            We will notify you when the employer updates your application status.
          </p>
          <p>Best regards,<br/>CareerHub Team</p>
        </div>
      `,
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
// Employer: Update applicant status
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "UNDER_REVIEW",
      "SHORTLISTED",
      "REJECTED",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Status must be UNDER_REVIEW, SHORTLISTED or REJECTED",
      });
    }

    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        candidate: {
          select: {
            name: true,
            email: true,
          },
        },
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

    if (application.status === status) {
      return res.status(200).json({
        success: true,
        message: "Application already has this status",
        data: application,
      });
    }

    const updatedApplication = await prisma.application.update({
      where: { id },
      data: { status },
    });

    const statusLabels = {
      UNDER_REVIEW: "Under Review",
      SHORTLISTED: "Shortlisted",
      REJECTED: "Rejected",
    };

    const statusMessages = {
      UNDER_REVIEW:
        "Your application is currently under review by the employer.",
      SHORTLISTED:
        "Congratulations! Your application has been shortlisted by the employer.",
      REJECTED:
        "Thank you for your interest. Unfortunately, your application was not selected by the employer.",
    };

    await sendNotificationEmail({
      to: application.candidate.email,
      subject: `Application Status Update - ${statusLabels[status]} | CareerHub`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
          <h2>Hello ${application.candidate.name || "Candidate"},</h2>
          <p>The employer has updated your job application.</p>
          <h3>Application Details</h3>
          <p><strong>Job Title:</strong> ${application.job.title}</p>
          <p><strong>Company:</strong> ${application.job.company.name}</p>
          <p><strong>Updated Application Status:</strong> ${statusLabels[status]}</p>
          <p>${statusMessages[status]}</p>
          <p>You can log in to CareerHub to view your application details.</p>
          <p>Best regards,<br/>CareerHub Team</p>
        </div>
      `,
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

// GET /api/applications/:id/applicant
// Employer: View applicant profile for their own company's job
const getApplicantProfile = async (req, res, next) => {
  try {
    const { id } = req.params;

    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        job: {
          include: {
            company: {
              select: {
                id: true,
                name: true,
                ownerId: true,
              },
            },
          },
        },
        candidate: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            location: true,
            headline: true,
            bio: true,
            website: true,
            github: true,
            linkedin: true,
            skills: true,
            education: true,
            experiences: true,
          },
        },
      },
    });

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    // Verify employer owns this job
    if (application.job.company.ownerId !== req.user.userId) {
      return res.status(403).json({
        message: "You cannot view applicants for another employer's job",
      });
    }

    // Generate signed URL for the exact resume submitted with this application
    const resumeViewUrl = application.resumePublicId
      ? generateApplicantResumeUrl(application.resumePublicId)
      : application.resumeLink || null;

    return res.status(200).json({
      success: true,
      message: "Applicant profile fetched successfully",
      data: {
        applicationId: application.id,
        applicationStatus: application.status,
        appliedAt: application.createdAt,
        coverLetter: application.coverLetter,

        resumeName: application.resumeName || "Candidate Resume",
        resumeLink: application.resumeLink,
        resumeViewUrl,

        job: {
          id: application.job.id,
          title: application.job.title,
          company: application.job.company.name,
        },
        applicant: application.candidate,
      },
    });
  } catch (error) {
    console.error("Get applicant profile error:", error);
    next(error);
  }
};

// GET /api/employer/applicants
// Employer: Get all applicants for their jobs
const getEmployerApplicants = async (req, res, next) => {
  try {
    const applications = await prisma.application.findMany({
      where: {
        job: {
          company: {
            ownerId: req.user.userId,
          },
        },
      },
      include: {
        candidate: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        job: {
          select: {
            id: true,
            title: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      message: "Employer applicants fetched successfully",
      data: applications,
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
  getApplicantProfile,
  getEmployerApplicants,
};
