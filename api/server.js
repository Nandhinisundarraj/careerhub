const path = require("path");
const dotenv = require("dotenv");

const envPath = path.resolve(__dirname, "../.env");

dotenv.config({
  path: envPath,
  override: true,
});

console.log("Environment file:", envPath);
console.log(
  "Resend API key loaded:",
  Boolean(process.env.RESEND_API_KEY)
);

const app = require("./app");

// Keep your existing listen/server code below

// Keep the rest of your existing server code below
const prisma = require("../backend/lib/prisma");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await prisma.$connect();

    console.log("PostgreSQL connected successfully");

    app.listen(PORT, () => {
      console.log(`CareerHub API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
};

startServer();
