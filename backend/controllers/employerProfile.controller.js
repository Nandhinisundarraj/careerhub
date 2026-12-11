
const prisma = require("../lib/prisma");

// GET EMPLOYER PROFILE
const getEmployerProfile = async (req, res) => {
  try {
    const employer = await prisma.user.findUnique({
      where: {
        id: req.user.userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        location: true,
        website: true,
        bio: true,
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!employer) {
      return res.status(404).json({
        message: "Employer not found",
      });
    }

    return res.status(200).json({
      message: "Employer profile fetched successfully",
      employer,
    });
  } catch (error) {
    console.error("Get employer profile error:", error);

    return res.status(500).json({
      message: "Failed to fetch employer profile",
    });
  }
};

// UPDATE EMPLOYER PROFILE
const updateEmployerProfile = async (req, res) => {
  try {
    const {
      name,
      phone,
      location,
      website,
      bio,
      companyName,
    } = req.body;

    const userId = req.user.userId;

    const existingEmployer = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!existingEmployer) {
      return res.status(404).json({
        message: "Employer not found",
      });
    }

    // Update employer details
    const updateData = {};

    if (name !== undefined) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;
    if (location !== undefined) updateData.location = location;
    if (website !== undefined) updateData.website = website;
    if (bio !== undefined) updateData.bio = bio;

    const employer = await prisma.user.update({
      where: {
        id: userId,
      },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        location: true,
        website: true,
        bio: true,
      },
    });

    // Create or update company details
    let company = null;

    if (companyName !== undefined) {
      company = await prisma.company.upsert({
        where: {
          ownerId: userId,
        },
        create: {
          name: companyName,
          ownerId: userId,
        },
        update: {
          name: companyName,
        },
      });
    } else {
      company = await prisma.company.findUnique({
        where: {
          ownerId: userId,
        },
      });
    }

    return res.status(200).json({
      message: "Employer profile updated successfully",
      employer: {
        ...employer,
        company,
      },
    });
  } catch (error) {
    console.error("Update employer profile error:", error);

    return res.status(500).json({
      message: "Failed to update employer profile",
    });
  }
};

module.exports = {
  getEmployerProfile,
  updateEmployerProfile,
};
