
const prisma = require("../lib/prisma");

const JOB_TYPES = [
  "FULL_TIME",
  "PART_TIME",
  "INTERNSHIP",
  "REMOTE",
];

const JOB_STATUSES = ["OPEN", "CLOSED"];

// Convert job title into URL-friendly slug
const createSlug = (title) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

// Generate a unique slug
const generateUniqueSlug = async (title, excludeId = null) => {
  const baseSlug = createSlug(title);
  let slug = baseSlug;
  let count = 1;

  while (true) {
    const existingJob = await prisma.job.findUnique({
      where: { slug },
    });

    if (!existingJob || existingJob.id === excludeId) {
      return slug;
    }

    slug = `${baseSlug}-${count}`;
    count++;
  }
};

// Validate job data
const validateJobData = (data, isUpdate = false) => {
  const {
    title,
    description,
    location,
    type,
    salaryMin,
    salaryMax,
    skills,
  } = data;

  if (!isUpdate || title !== undefined) {
    if (typeof title !== "string" || !title.trim()) {
      return "Job title is required";
    }
  }

  if (!isUpdate || description !== undefined) {
    if (typeof description !== "string" || !description.trim()) {
      return "Job description is required";
    }
  }

  if (!isUpdate || location !== undefined) {
    if (typeof location !== "string" || !location.trim()) {
      return "Job location is required";
    }
  }

  if (!isUpdate || type !== undefined) {
    if (!JOB_TYPES.includes(type)) {
      return "Please provide a valid job type";
    }
  }

  if (salaryMin !== undefined && salaryMin !== null) {
    if (!Number.isInteger(salaryMin) || salaryMin < 0) {
      return "Minimum salary must be a non-negative number";
    }
  }

  if (salaryMax !== undefined && salaryMax !== null) {
    if (!Number.isInteger(salaryMax) || salaryMax < 0) {
      return "Maximum salary must be a non-negative number";
    }
  }

  if (
    salaryMin != null &&
    salaryMax != null &&
    salaryMax < salaryMin
  ) {
    return "Maximum salary must be greater than or equal to minimum salary";
  }

  if (
    skills !== undefined &&
    (!Array.isArray(skills) ||
      !skills.every((skill) => typeof skill === "string"))
  ) {
    return "Skills must be an array of strings";
  }

  return null;
};

// GET /api/jobs
// Public: Get OPEN jobs with search, filters and pagination
const getAllJobs = async (req, res, next) => {
  try {
    const {
      q,
      location,
      type,
      page = "1",
      limit = "10",
    } = req.query;

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(
      50,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    if (type && !JOB_TYPES.includes(type)) {
      return res.status(400).json({
        message: "Invalid job type",
      });
    }

    const where = {
      status: "OPEN",
    };

    if (q && q.trim()) {
      where.OR = [
        {
          title: {
            contains: q.trim(),
            mode: "insensitive",
          },
        },
        {
          description: {
            contains: q.trim(),
            mode: "insensitive",
          },
        },
        {
          skills: {
            has: q.trim(),
          },
        },
      ];
    }

    if (location && location.trim()) {
      where.location = {
        contains: location.trim(),
        mode: "insensitive",
      };
    }

    if (type) {
      where.type = type;
    }

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        include: {
          company: {
            select: {
              id: true,
              name: true,
            },
          },
          _count: {
            select: {
              applications: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip: (currentPage - 1) * pageSize,
        take: pageSize,
      }),

      prisma.job.count({ where }),
    ]);

    return res.status(200).json({
      data: jobs,
      meta: {
        page: currentPage,
        limit: pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/jobs/:idOrSlug
// Public: Get one job with company details
const getJobByIdOrSlug = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;

    const job = await prisma.job.findFirst({
      where: {
        OR: [
          { id: idOrSlug },
          { slug: idOrSlug },
        ],
      },
      include: {
        company: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            applications: true,
          },
        },
      },
    });

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    return res.status(200).json({
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/jobs
// Employer: Create a job
const createJob = async (req, res, next) => {
  try {
    const validationError = validateJobData(req.body);

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const {
      title,
      description,
      location,
      type,
      salaryMin = null,
      salaryMax = null,
      skills = [],
    } = req.body;

    const company = await prisma.company.findUnique({
      where: {
        ownerId: req.user.userId,
      },
    });

    if (!company) {
      return res.status(404).json({
        message: "Company profile not found",
      });
    }

    const slug = await generateUniqueSlug(title);

    const job = await prisma.job.create({
      data: {
        title: title.trim(),
        slug,
        description: description.trim(),
        location: location.trim(),
        type,
        salaryMin,
        salaryMax,
        skills: skills.map((skill) => skill.trim()).filter(Boolean),
        companyId: company.id,
      },
      include: {
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Job created successfully",
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/jobs/:id
// Employer: Update own job
const updateJob = async (req, res, next) => {
  try {
    const { id } = req.params;

    const validationError = validateJobData(req.body, true);

    if (validationError) {
      return res.status(400).json({
        message: validationError,
      });
    }

    const existingJob = await prisma.job.findUnique({
      where: { id },
      include: {
        company: true,
      },
    });

    if (!existingJob) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    if (existingJob.company.ownerId !== req.user.userId) {
      return res.status(403).json({
        message: "You cannot update another employer's job",
      });
    }

    const {
      title,
      description,
      location,
      type,
      salaryMin,
      salaryMax,
      skills,
    } = req.body;

    const updateData = {};

    if (title !== undefined) {
      updateData.title = title.trim();

      if (title.trim() !== existingJob.title) {
        updateData.slug = await generateUniqueSlug(title, id);
      }
    }

    if (description !== undefined) {
      updateData.description = description.trim();
    }

    if (location !== undefined) {
      updateData.location = location.trim();
    }

    if (type !== undefined) updateData.type = type;
    if (salaryMin !== undefined) updateData.salaryMin = salaryMin;
    if (salaryMax !== undefined) updateData.salaryMax = salaryMax;

    if (skills !== undefined) {
      updateData.skills = skills
        .map((skill) => skill.trim())
        .filter(Boolean);
    }

    const updatedJob = await prisma.job.update({
      where: { id },
      data: updateData,
      include: {
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      message: "Job updated successfully",
      data: updatedJob,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/jobs/:id/status
// Employer: Open or close own job
const updateJobStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!JOB_STATUSES.includes(status)) {
      return res.status(400).json({
        message: "Status must be OPEN or CLOSED",
      });
    }

    const job = await prisma.job.findUnique({
      where: { id },
      include: {
        company: true,
      },
    });

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    if (job.company.ownerId !== req.user.userId) {
      return res.status(403).json({
        message: "You cannot change another employer's job",
      });
    }

    const updatedJob = await prisma.job.update({
      where: { id },
      data: { status },
    });

    return res.status(200).json({
      success: true,
      message: `Job ${status.toLowerCase()} successfully`,
      data: updatedJob,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/jobs/:id
// Employer: Delete own job
const deleteJob = async (req, res, next) => {
  try {
    const { id } = req.params;

    const job = await prisma.job.findUnique({
      where: { id },
      include: {
        company: true,
      },
    });

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    if (job.company.ownerId !== req.user.userId) {
      return res.status(403).json({
        message: "You cannot delete another employer's job",
      });
    }

    await prisma.job.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Job deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/employer/jobs
// Employer: Get own jobs with applicant counts
const getEmployerJobs = async (req, res, next) => {
  try {
    const company = await prisma.company.findUnique({
      where: {
        ownerId: req.user.userId,
      },
    });

    if (!company) {
      return res.status(404).json({
        message: "Company profile not found",
      });
    }

    const jobs = await prisma.job.findMany({
      where: {
        companyId: company.id,
      },
      include: {
        _count: {
          select: {
            applications: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      data: jobs,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/jobs/:id/applications
// Employer: View applicants for own job
const getJobApplications = async (req, res, next) => {
  try {
    const { id } = req.params;

    const job = await prisma.job.findUnique({
      where: { id },
      include: {
        company: true,
      },
    });

    if (!job) {
      return res.status(404).json({
        message: "Job not found",
      });
    }

    if (job.company.ownerId !== req.user.userId) {
      return res.status(403).json({
        message: "You cannot view applicants for another employer's job",
      });
    }

    const applications = await prisma.application.findMany({
      where: {
        jobId: id,
      },
      include: {
        candidate: {
          select: {
            id: true,
            name: true,
            email: true,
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

module.exports = {
  getAllJobs,
  getJobByIdOrSlug,
  createJob,
  updateJob,
  updateJobStatus,
  deleteJob,
  getEmployerJobs,
  getJobApplications,
};
