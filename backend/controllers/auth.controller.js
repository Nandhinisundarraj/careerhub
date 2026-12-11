
const bcrypt = require("bcryptjs");
const prisma = require("../lib/prisma");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const sendEmail = require("../utils/email");

// ==========================================
// 1. REGISTER
// ==========================================

const register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      confirmPassword,
      role,
      companyName,
    } = req.body;

    if (!name || !email || !password || !confirmPassword || !role) {
      return res.status(400).json({
        message: "All required fields must be provided",
      });
    }

    if (!name.trim()) {
      return res.status(400).json({
        message: "Name cannot be empty",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    if (!["CANDIDATE", "EMPLOYER"].includes(role)) {
      return res.status(400).json({
        message: "Role must be CANDIDATE or EMPLOYER",
      });
    }

    if (role === "EMPLOYER" && !companyName?.trim()) {
      return res.status(400).json({
        message: "Company name is required for employers",
      });
    }

    if (
      password.length < 8 ||
      !/[A-Za-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      return res.status(400).json({
        message:
          "Password must contain at least 8 characters, one letter and one number",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Password and confirm password do not match",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name: name.trim(),
          email: normalizedEmail,
          passwordHash,
          role,
        },
      });

      if (role === "EMPLOYER") {
        await tx.company.create({
          data: {
            name: companyName.trim(),
            ownerId: newUser.id,
          },
        });
      }

      return newUser;
    });

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    next(error);
  }
};

// ==========================================
// 2. SEND LOGIN OTP EMAIL
// ==========================================

const sendLoginOtpEmail = async (email, otp, name) => {
  await sendEmail({
    to: email,
    subject: "CareerHub Login Verification Code",
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>CareerHub Login Verification</h2>

        <p>Hello ${name},</p>

        <p>Use the following verification code to complete your login:</p>

        <h1 style="color: #2563eb; letter-spacing: 8px;">
          ${otp}
        </h1>

        <p>This code expires in 5 minutes.</p>

        <p>If you did not request this code, please ignore this email.</p>

        <p>Regards,<br/>CareerHub Team</p>
      </div>
    `,
  });
};

// ==========================================
// 3. LOGIN - CHECK EMAIL AND PASSWORD
// ==========================================

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Find user
    const user = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    // Generate six-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Hash OTP before storing
    const otpHash = await bcrypt.hash(otp, 10);

    // Expire after 5 minutes
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // Save or replace existing OTP
    await prisma.loginOtp.upsert({
      where: {
        userId: user.id,
      },
      update: {
        otpHash,
        expiresAt,
        attempts: 0,
      },
      create: {
        userId: user.id,
        otpHash,
        expiresAt,
        attempts: 0,
      },
    });

    // Send OTP email
    try {
      await sendLoginOtpEmail(
        user.email,
        otp,
        user.name
      );
    } catch (emailError) {
      console.error("OTP email error:", emailError);

      await prisma.loginOtp.deleteMany({
        where: {
          userId: user.id,
        },
      });

      return res.status(500).json({
        success: false,
        message: "Unable to send verification code. Please try again.",
      });
    }

    // No JWT before OTP verification
    return res.status(200).json({
      success: true,
      requiresOtp: true,
      message: "Verification code sent to your registered email address.",
      email: user.email,
    });

  } catch (error) {
    next(error);
  }
};

// ==========================================
// 4. VERIFY LOGIN OTP
// ==========================================

const verifyLoginOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        message: "Email and OTP are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const enteredOtp = String(otp).trim();

    // Validate six-digit OTP
    if (!/^\d{6}$/.test(enteredOtp)) {
      return res.status(400).json({
        message: "Please enter a valid six-digit OTP",
      });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid verification request",
      });
    }

    // Find OTP record
    const otpRecord = await prisma.loginOtp.findUnique({
      where: {
        userId: user.id,
      },
    });

    if (!otpRecord) {
      return res.status(400).json({
        message: "OTP not found. Please login again.",
      });
    }

    // Check expiry
    if (otpRecord.expiresAt <= new Date()) {
      await prisma.loginOtp.deleteMany({
        where: {
          userId: user.id,
        },
      });

      return res.status(400).json({
        message: "OTP has expired. Please login again.",
      });
    }

    // Check maximum attempts
    if (otpRecord.attempts >= 5) {
      await prisma.loginOtp.deleteMany({
        where: {
          userId: user.id,
        },
      });

      return res.status(429).json({
        message: "Too many incorrect attempts. Please login again.",
      });
    }

    // Compare OTP with stored hash
    const isOtpValid = await bcrypt.compare(
      enteredOtp,
      otpRecord.otpHash
    );

    if (!isOtpValid) {
      const updatedOtp = await prisma.loginOtp.update({
        where: {
          userId: user.id,
        },
        data: {
          attempts: {
            increment: 1,
          },
        },
      });

      if (updatedOtp.attempts >= 5) {
        await prisma.loginOtp.deleteMany({
          where: {
            userId: user.id,
          },
        });

        return res.status(429).json({
          message: "Too many incorrect attempts. Please login again.",
        });
      }

      return res.status(400).json({
        message: "Incorrect verification code",
        remainingAttempts: 5 - updatedOtp.attempts,
      });
    }

    // Check JWT secret
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    // Generate JWT only after successful OTP verification
    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
      }
    );

    // Delete OTP after successful verification
    await prisma.loginOtp.delete({
      where: {
        userId: user.id,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    next(error);
  }
};

// ==========================================
// 5. GET LOGGED-IN USER
// ==========================================

const getMe = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        id: req.user.userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// EXPORTS
// ==========================================

module.exports = {
  register,
  login,
  verifyLoginOtp,
  getMe,
};
