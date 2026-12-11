
const express = require("express");
const cors = require("cors");

const healthRoutes = require("./routes/health.routes");
const authRoutes = require("./routes/auth.routes");
const jobRoutes = require("./routes/job.routes");
const applicationRoutes = require("./routes/application.routes");
const employerRoutes = require("./routes/employer.routes");
const profileRoutes = require("./routes/profile.routes");
const savedJobRoutes = require("./routes/savedjob.routes");

const requestLogger = require("../backend/middleware/requestLogger");
const errorHandler = require("../backend/middleware/errorHandler");

const app = express();

app.use(express.json());

app.use(requestLogger);


const cors = require("cors");

const allowedOrigins = [
  "http://localhost:5173",
  "https://careerhub-jobportal-20zm.onrender.com",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);


// API routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
// app.use("/api/employer/jobs", jobRoutes);
app.use("/api/employer", employerRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/saved-jobs", savedJobRoutes);
// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

// Central error handler
app.use(errorHandler);

module.exports = app;
