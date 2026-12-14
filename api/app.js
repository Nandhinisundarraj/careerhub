
const express = require("express");
const cors = require("cors");

// Import routes
const healthRoutes = require("./routes/health.routes");
const authRoutes = require("./routes/auth.routes");
const jobRoutes = require("./routes/job.routes");
const applicationRoutes = require("./routes/application.routes");
const employerRoutes = require("./routes/employer.routes");
const profileRoutes = require("./routes/profile.routes");
const savedJobRoutes = require("./routes/savedjob.routes");

// Import middleware
const requestLogger = require("../backend/middleware/requestLogger");
const errorHandler = require("../backend/middleware/errorHandler");

const app = express();

// Allowed frontend origins
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://careerhub-chi-seven.vercel.app",
   "https://careerhub-ouq70aacu-xyz-15b5.vercel.app",
  "https://careerhub-tmx7.vercel.app",
  
]
// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.log("Blocked CORS origin:", origin);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Body parser
app.use(express.json());

// Request logger
app.use(requestLogger);

// Root health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CareerHub Backend is running on Vercel",
  });
});

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/employer", employerRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/saved-jobs", savedJobRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Central error handler
app.use(errorHandler);

module.exports = app;
