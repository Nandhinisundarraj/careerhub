
const prisma = require("../lib/prisma");

// GET candidate profile
const getProfile = async (req, res) => {
  try {
    const profile = await prisma.user.findUnique({
      where: {
        id: req.user.userId,
      },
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
        resumeUrl: true,
        coverLetter: true,
        skills: true,
        education: true,
        experiences: true,
      },
    });

    if (!profile) {
      return res.status(404).json({
        message: "Profile not found",
      });
    }

    return res.status(200).json({
      message: "Profile fetched successfully",
      profile,
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      message: "Failed to fetch profile",
    });
  }
};

// UPDATE candidate profile
const updateProfile = async (req, res) => {
  try {
    const {
      name,
      phone,
      location,
      headline,
      bio,
      website,
      github,
      linkedin,
      resumeUrl,
      coverLetter,
      skills,
    } = req.body;

    // Validate skills
    if (skills !== undefined && !Array.isArray(skills)) {
      return res.status(400).json({
        message: "Skills must be an array",
      });
    }

    const profile = await prisma.user.update({
      where: {
        id: req.user.userId,
      },
      data: {
        ...(name !== undefined && { name }),
        ...(phone !== undefined && { phone }),
        ...(location !== undefined && { location }),
        ...(headline !== undefined && { headline }),
        ...(bio !== undefined && { bio }),
        ...(website !== undefined && { website }),
        ...(github !== undefined && { github }),
        ...(linkedin !== undefined && { linkedin }),
        ...(resumeUrl !== undefined && { resumeUrl }),
        ...(coverLetter !== undefined && { coverLetter }),
        ...(skills !== undefined && { skills }),
      },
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
        resumeUrl: true,
        coverLetter: true,
        skills: true,
        education: true,
        experiences: true,
      },
    });

    return res.status(200).json({
      message: "Profile updated successfully",
      profile,
    });
  } catch (error) {
    console.error("Update profile error:", error);

    return res.status(500).json({
      message: "Failed to update profile",
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
