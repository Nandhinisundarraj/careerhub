
require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env")
});

const app = require("./app");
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
