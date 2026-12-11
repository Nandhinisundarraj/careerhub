
const prisma = require("../lib/prisma");

// ADD EDUCATION
const addEducation = async (req, res) => {
  try {
    const {
      institution,
      degree,
      fieldOfStudy,
      startYear,
      endYear,
      grade,
    } = req.body;

    if (!institution || !degree || startYear === undefined) {
      return res.status(400).json({
        message: "Institution, degree and start year are required",
      });
    }

    const education = await prisma.education.create({
      data: {
        candidateId: req.user.userId,
        institution,
        degree,
        fieldOfStudy,
        startYear: Number(startYear),
        endYear:
          endYear !== undefined && endYear !== null
            ? Number(endYear)
            : null,
        grade,
      },
    });

    return res.status(201).json({
      message: "Education added successfully",
      education,
    });
  } catch (error) {
    console.error("Add education error:", error);
    return res.status(500).json({
      message: "Failed to add education",
    });
  }
};

// GET ALL EDUCATION
const getEducation = async (req, res) => {
  try {
    const education = await prisma.education.findMany({
      where: {
        candidateId: req.user.userId,
      },
      orderBy: {
        startYear: "desc",
      },
    });

    return res.status(200).json({
      message: "Education fetched successfully",
      education,
    });
  } catch (error) {
    console.error("Get education error:", error);
    return res.status(500).json({
      message: "Failed to fetch education",
    });
  }
};

// UPDATE EDUCATION
const updateEducation = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      institution,
      degree,
      fieldOfStudy,
      startYear,
      endYear,
      grade,
    } = req.body;

    const existingEducation = await prisma.education.findFirst({
      where: {
        id,
        candidateId: req.user.userId,
      },
    });

    if (!existingEducation) {
      return res.status(404).json({
        message: "Education not found",
      });
    }

    const education = await prisma.education.update({
      where: { id },
      data: {
        ...(institution !== undefined && { institution }),
        ...(degree !== undefined && { degree }),
        ...(fieldOfStudy !== undefined && { fieldOfStudy }),
        ...(startYear !== undefined && {
          startYear: Number(startYear),
        }),
        ...(endYear !== undefined && {
          endYear: endYear === null ? null : Number(endYear),
        }),
        ...(grade !== undefined && { grade }),
      },
    });

    return res.status(200).json({
      message: "Education updated successfully",
      education,
    });
  } catch (error) {
    console.error("Update education error:", error);
    return res.status(500).json({
      message: "Failed to update education",
    });
  }
};

// DELETE EDUCATION
const deleteEducation = async (req, res) => {
  try {
    const { id } = req.params;

    const existingEducation = await prisma.education.findFirst({
      where: {
        id,
        candidateId: req.user.userId,
      },
    });

    if (!existingEducation) {
      return res.status(404).json({
        message: "Education not found",
      });
    }

    await prisma.education.delete({
      where: { id },
    });

    return res.status(200).json({
      message: "Education deleted successfully",
    });
  } catch (error) {
    console.error("Delete education error:", error);
    return res.status(500).json({
      message: "Failed to delete education",
    });
  }
};

module.exports = {
  addEducation,
  getEducation,
  updateEducation,
  deleteEducation,
};
