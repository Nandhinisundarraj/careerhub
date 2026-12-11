
const prisma = require("../lib/prisma");
const cloudinary = require("../config/cloudinary");

// Helper: Upload PDF buffer to Cloudinary
const uploadToCloudinary = (file, userId) => {
  return new Promise((resolve, reject) => {
    const publicId = `careerhub/resumes/${userId}_${Date.now()}.pdf`;

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "raw",
        type: "authenticated",
        public_id: publicId,
        overwrite: false,
      },
      (error, result) => {
        // if (error) {
        //   return reject(error);
        // }
        if (error) {
  console.error("CLOUDINARY UPLOAD ERROR:", {
    message: error.message,
    http_code: error.http_code,
    name: error.name,
    error: error.error,
  });

  return reject(error);
}

        resolve(result);
      }
    );

    uploadStream.end(file.buffer);
  });
};

// Helper: Delete PDF from Cloudinary
const deleteFromCloudinary = async (publicId) => {
  if (!publicId) return;

  return cloudinary.uploader.destroy(publicId, {
    resource_type: "raw",
    type: "authenticated",
  });
};

// UPLOAD / REPLACE RESUME
const uploadResume = async (req, res) => {
  let uploadedFile;

  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select a PDF resume",
      });
    }

    // Check actual PDF file signature
    if (req.file.buffer.subarray(0, 5).toString() !== "%PDF-") {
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
     console.log("Starting Cloudinary upload...");
     uploadedFile = await uploadToCloudinary(req.file, userId);
     console.log("Cloudinary upload completed:", uploadedFile.public_id);
    // Save resume details in PostgreSQL
    await prisma.user.update({
      where: { id: userId },
      data: {
        resumeUrl: uploadedFile.secure_url,
        resumePublicId: uploadedFile.public_id,
      },
    });

    // Delete previous resume after successful database update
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
    // Remove newly uploaded file if database update fails
    if (uploadedFile?.public_id) {
      try {
        await deleteFromCloudinary(uploadedFile.public_id);
      } catch (deleteError) {
        console.error("Cloudinary cleanup error:", deleteError);
      }
    }

    console.error("Upload resume error:", error);

    return res.status(500).json({
      message: "Failed to upload resume",
    });
  }
};

// GET / DOWNLOAD RESUME
// GET / VIEW RESUME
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

    // Generate temporary signed URL
    const downloadUrl = cloudinary.utils.private_download_url(
      user.resumePublicId,
      "pdf",
      {
        resource_type: "raw",
        type: "authenticated",
        expires_at: Math.floor(Date.now() / 1000) + 300,
        attachment: false,
      }
    );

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

// DELETE RESUME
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

module.exports = {
  uploadResume,
  getResume,
  deleteResume,
};
