
const prisma = require("../lib/prisma");

// ADD EXPERIENCE
const addExperience = async (req, res) => {
  try {
    const {
      jobTitle,
      companyName,
      employmentType,
      location,
      startDate,
      endDate,
      currentlyWorking,
      description,
    } = req.body;

    if (!jobTitle || !companyName || !startDate) {
      return res.status(400).json({
        message: "Job title, company name and start date are required",
      });
    }

    const parsedStartDate = new Date(startDate);
    const parsedEndDate = endDate ? new Date(endDate) : null;

    if (Number.isNaN(parsedStartDate.getTime())) {
      return res.status(400).json({
        message: "Invalid start date",
      });
    }

    if (parsedEndDate && Number.isNaN(parsedEndDate.getTime())) {
      return res.status(400).json({
        message: "Invalid end date",
      });
    }

    const isCurrentlyWorking = currentlyWorking === true;

    if (
      !isCurrentlyWorking &&
      parsedEndDate &&
      parsedEndDate < parsedStartDate
    ) {
      return res.status(400).json({
        message: "End date cannot be earlier than start date",
      });
    }

    const experience = await prisma.experience.create({
      data: {
        candidateId: req.user.userId,
        jobTitle,
        companyName,
        employmentType,
        location,
        startDate: parsedStartDate,
        endDate: isCurrentlyWorking ? null : parsedEndDate,
        currentlyWorking: isCurrentlyWorking,
        description,
      },
    });

    return res.status(201).json({
      message: "Experience added successfully",
      experience,
    });
  } catch (error) {
    console.error("Add experience error:", error);
    return res.status(500).json({
      message: "Failed to add experience",
    });
  }
};

// GET ALL EXPERIENCES
const getExperiences = async (req, res) => {
  try {
    const experiences = await prisma.experience.findMany({
      where: {
        candidateId: req.user.userId,
      },
      orderBy: {
        startDate: "desc",
      },
    });

    return res.status(200).json({
      message: "Experiences fetched successfully",
      experiences,
    });
  } catch (error) {
    console.error("Get experiences error:", error);
    return res.status(500).json({
      message: "Failed to fetch experiences",
    });
  }
};

// UPDATE EXPERIENCE
const updateExperience = async (req, res) => {
  try {
    const { id } = req.params;

    const existingExperience = await prisma.experience.findFirst({
      where: {
        id,
        candidateId: req.user.userId,
      },
    });

    if (!existingExperience) {
      return res.status(404).json({
        message: "Experience not found",
      });
    }

    const {
      jobTitle,
      companyName,
      employmentType,
      location,
      startDate,
      endDate,
      currentlyWorking,
      description,
    } = req.body;

    const parsedStartDate =
      startDate !== undefined ? new Date(startDate) : undefined;

    const parsedEndDate =
      endDate !== undefined && endDate !== null
        ? new Date(endDate)
        : endDate === null
          ? null
          : undefined;

    if (
      parsedStartDate &&
      Number.isNaN(parsedStartDate.getTime())
    ) {
      return res.status(400).json({
        message: "Invalid start date",
      });
    }

    if (
      parsedEndDate &&
      Number.isNaN(parsedEndDate.getTime())
    ) {
      return res.status(400).json({
        message: "Invalid end date",
      });
    }

    const finalCurrentlyWorking =
      currentlyWorking !== undefined
        ? currentlyWorking === true
        : existingExperience.currentlyWorking;

    const finalStartDate =
      parsedStartDate || existingExperience.startDate;

    const finalEndDate = finalCurrentlyWorking
      ? null
      : parsedEndDate !== undefined
        ? parsedEndDate
        : existingExperience.endDate;

    if (
      finalEndDate &&
      finalEndDate < finalStartDate
    ) {
      return res.status(400).json({
        message: "End date cannot be earlier than start date",
      });
    }

    const experience = await prisma.experience.update({
      where: { id },
      data: {
        ...(jobTitle !== undefined && { jobTitle }),
        ...(companyName !== undefined && { companyName }),
        ...(employmentType !== undefined && { employmentType }),
        ...(location !== undefined && { location }),
        ...(parsedStartDate !== undefined && {
          startDate: parsedStartDate,
        }),
        endDate: finalEndDate,
        currentlyWorking: finalCurrentlyWorking,
        ...(description !== undefined && { description }),
      },
    });

    return res.status(200).json({
      message: "Experience updated successfully",
      experience,
    });
  } catch (error) {
    console.error("Update experience error:", error);
    return res.status(500).json({
      message: "Failed to update experience",
    });
  }
};

// DELETE EXPERIENCE
const deleteExperience = async (req, res) => {
  try {
    const { id } = req.params;

    const existingExperience = await prisma.experience.findFirst({
      where: {
        id,
        candidateId: req.user.userId,
      },
    });

    if (!existingExperience) {
      return res.status(404).json({
        message: "Experience not found",
      });
    }

    await prisma.experience.delete({
      where: { id },
    });

    return res.status(200).json({
      message: "Experience deleted successfully",
    });
  } catch (error) {
    console.error("Delete experience error:", error);
    return res.status(500).json({
      message: "Failed to delete experience",
    });
  }
};

module.exports = {
  addExperience,
  getExperiences,
  updateExperience,
  deleteExperience,
};
