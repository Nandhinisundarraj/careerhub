
const express = require("express");
const cors = require("cors");

const healthRoutes = require("./routes/health.routes");
const authRoutes = require("./routes/auth.routes");
const jobRoutes = require("./routes/job.routes");
const applicationRoutes = require("./routes/application.routes");
const employerRoutes = require("./routes/employer.routes");

const requestLogger = require("../backend/middleware/requestLogger");
const errorHandler = require("../backend/middleware/errorHandler");

const app = express();

app.use(express.json());

app.use(requestLogger);

app.use(
  cors({
    origin: process.env.DASHBOARD_URL,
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
// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

// Central error handler
app.use(errorHandler);

module.exports = app;
