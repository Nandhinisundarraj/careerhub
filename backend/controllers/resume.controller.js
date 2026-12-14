
const prisma = require("../lib/prisma");
const cloudinary = require("../config/cloudinary");

// =====================================
// CLOUDINARY HELPERS
// =====================================

// Upload PDF buffer to Cloudinary
const uploadToCloudinary = (file, userId) => {
  return new Promise((resolve, reject) => {
    const publicId = `careerhub/resumes/${userId}_${Date.now()}`;

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "raw",
        type: "authenticated",
        public_id: publicId,
        overwrite: false,
        format: "pdf",
      },
      (error, result) => {
        if (error) {
          console.error("CLOUDINARY UPLOAD ERROR:", error);
          return reject(error);
        }

        resolve(result);
      }
    );

    uploadStream.end(file.buffer);
  });
};

// Delete PDF from Cloudinary
const deleteFromCloudinary = async (publicId) => {
  if (!publicId) return;

  return cloudinary.uploader.destroy(publicId, {
    resource_type: "raw",
    type: "authenticated",
  });
};

// Validate PDF file
const isValidPdf = (file) => {
  return (
    file &&
    file.buffer &&
    file.buffer.subarray(0, 5).toString() === "%PDF-"
  );
};

// Generate temporary signed URL
const generateResumeUrl = (publicId) => {
  return cloudinary.utils.private_download_url(
    publicId,
    "pdf",
    {
      resource_type: "raw",
      type: "authenticated",
      expires_at: Math.floor(Date.now() / 1000) + 300,
      attachment: false,
    }
  );
};

// =====================================
// MULTIPLE RESUME FUNCTIONS
// =====================================

// POST /resumes
// Upload a new resume
const uploadMultipleResume = async (req, res) => {
  let uploadedFile;

  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select a PDF resume",
      });
    }

    if (!isValidPdf(req.file)) {
      return res.status(400).json({
        message: "Invalid PDF file",
      });
    }

    const userId = req.user.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      return res.status(404).json({
        message: "Candidate not found",
      });
    }

    const resumeName =
      req.body.name?.trim() ||
      req.file.originalname.replace(/\.pdf$/i, "");

    if (!resumeName || resumeName.length > 100) {
      return res.status(400).json({
        message: "Resume name must contain between 1 and 100 characters",
      });
    }

    // Upload file to Cloudinary
    uploadedFile = await uploadToCloudinary(req.file, userId);

    // Save resume details in PostgreSQL
    const resume = await prisma.resume.create({
      data: {
        candidateId: userId,
        name: resumeName,
        resumeUrl: uploadedFile.secure_url,
        publicId: uploadedFile.public_id,
      },
      select: {
        id: true,
        name: true,
        createdAt: true,
      },
    });

    return res.status(201).json({
      message: "Resume uploaded successfully",
      resume,
    });
  } catch (error) {
    // Remove uploaded file if database operation fails
    if (uploadedFile?.public_id) {
      try {
        await deleteFromCloudinary(uploadedFile.public_id);
      } catch (cleanupError) {
        console.error("Cloudinary cleanup error:", cleanupError);
      }
    }

    console.error("Upload multiple resume error:", error);

    return res.status(500).json({
      message: "Failed to upload resume",
    });
  }
};

// =====================================
// GET ALL RESUMES
// =====================================

// GET /resumes
const getAllResumes = async (req, res) => {
  try {
    const resumes = await prisma.resume.findMany({
      where: {
        candidateId: req.user.userId,
      },
      select: {
        id: true,
        name: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      message: "Resumes fetched successfully",
      resumes,
    });
  } catch (error) {
    console.error("Get all resumes error:", error);

    return res.status(500).json({
      message: "Failed to fetch resumes",
    });
  }
};

// =====================================
// VIEW A PARTICULAR RESUME
// =====================================

// GET /resumes/:id/view
const viewMultipleResume = async (req, res) => {
  try {
    const resume = await prisma.resume.findFirst({
      where: {
        id: req.params.id,
        candidateId: req.user.userId,
      },
    });

    if (!resume) {
      return res.status(404).json({
        message: "Resume not found",
      });
    }

    const viewUrl = generateResumeUrl(resume.publicId);

    return res.status(200).json({
      message: "Resume URL generated successfully",
      resume: {
        id: resume.id,
        name: resume.name,
      },
      viewUrl,
      expiresIn: "5 minutes",
    });
  } catch (error) {
    console.error("View resume error:", error);

    return res.status(500).json({
      message: "Failed to view resume",
    });
  }
};

// =====================================
// DELETE A PARTICULAR RESUME
// =====================================

// DELETE /resumes/:id
const deleteMultipleResume = async (req, res) => {
  try {
    const resume = await prisma.resume.findFirst({
      where: {
        id: req.params.id,
        candidateId: req.user.userId,
      },
    });

    if (!resume) {
      return res.status(404).json({
        message: "Resume not found",
      });
    }

    // Check whether this resume has been submitted
    // with any job application.
    const existingApplication = await prisma.application.findFirst({
      where: {
        resumePublicId: resume.publicId,
      },
      select: {
        id: true,
      },
    });

    if (existingApplication) {
      return res.status(400).json({
        message:
          "This resume has already been used in a job application and cannot be deleted.",
      });
    }

    // Delete from Cloudinary
    await deleteFromCloudinary(resume.publicId);

    // Delete from PostgreSQL
    await prisma.resume.delete({
      where: {
        id: resume.id,
      },
    });

    return res.status(200).json({
      message: "Resume deleted successfully",
    });
  } catch (error) {
    console.error("Delete multiple resume error:", error);

    return res.status(500).json({
      message: "Failed to delete resume",
    });
  }
};

// =====================================
// LEGACY SINGLE-RESUME FUNCTIONS
// Preserved for existing functionality
// =====================================

// POST /resume
const uploadResume = async (req, res) => {
  let uploadedFile;

  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select a PDF resume",
      });
    }

    if (!isValidPdf(req.file)) {
      return res.status(400).json({
        message: "Invalid PDF file",
      });
    }

    const userId = req.user.userId;

    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        resumePublicId: true,
      },
    });

    if (!existingUser) {
      return res.status(404).json({
        message: "Candidate not found",
      });
    }

    // Upload new resume
    uploadedFile = await uploadToCloudinary(req.file, userId);

    // Update legacy user resume fields
    await prisma.user.update({
      where: { id: userId },
      data: {
        resumeUrl: uploadedFile.secure_url,
        resumePublicId: uploadedFile.public_id,
      },
    });

    // Delete old resume after successful update
    if (existingUser.resumePublicId) {
      try {
        await deleteFromCloudinary(existingUser.resumePublicId);
      } catch (deleteError) {
        console.error("Old resume deletion error:", deleteError);
      }
    }

    return res.status(200).json({
      message: "Resume uploaded successfully",
      resumeUrl: uploadedFile.secure_url,
    });
  } catch (error) {
    if (uploadedFile?.public_id) {
      try {
        await deleteFromCloudinary(uploadedFile.public_id);
      } catch (cleanupError) {
        console.error("Cloudinary cleanup error:", cleanupError);
      }
    }

    console.error("Upload resume error:", error);

    return res.status(500).json({
      message: "Failed to upload resume",
    });
  }
};

// =====================================
// GET LEGACY SINGLE RESUME
// =====================================

// GET /resume
const getResume = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: {
        resumePublicId: true,
      },
    });

    if (!user || !user.resumePublicId) {
      return res.status(404).json({
        message: "Resume not found",
      });
    }

    const downloadUrl = generateResumeUrl(user.resumePublicId);

    return res.status(200).json({
      message: "Resume fetched successfully",
      downloadUrl,
      expiresIn: "5 minutes",
    });
  } catch (error) {
    console.error("Get resume error:", error);

    return res.status(500).json({
      message: "Failed to fetch resume",
    });
  }
};

// =====================================
// DELETE LEGACY SINGLE RESUME
// =====================================

// DELETE /resume
const deleteResume = async (req, res) => {
  try {
    const userId = req.user.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        resumePublicId: true,
      },
    });

    if (!user || !user.resumePublicId) {
      return res.status(404).json({
        message: "Resume not found",
      });
    }

    // Check whether this resume has been used in an application
    const existingApplication = await prisma.application.findFirst({
      where: {
        resumePublicId: user.resumePublicId,
      },
      select: {
        id: true,
      },
    });

    if (existingApplication) {
      return res.status(400).json({
        message:
          "This resume has already been used in a job application and cannot be deleted.",
      });
    }

    await prisma.user.update({
      where: { id: userId },
      data: {
        resumeUrl: null,
        resumePublicId: null,
      },
    });

    try {
      await deleteFromCloudinary(user.resumePublicId);
    } catch (deleteError) {
      console.error("Cloudinary deletion error:", deleteError);

      return res.status(500).json({
        message: "Resume removed from profile, but cloud deletion failed",
      });
    }

    return res.status(200).json({
      message: "Resume deleted successfully",
    });
  } catch (error) {
    console.error("Delete resume error:", error);

    return res.status(500).json({
      message: "Failed to delete resume",
    });
  }
};

// =====================================
// EXPORT CONTROLLERS
// =====================================

module.exports = {
  uploadResume,
  getResume,
  deleteResume,

  uploadMultipleResume,
  getAllResumes,
  viewMultipleResume,
  deleteMultipleResume,
};
