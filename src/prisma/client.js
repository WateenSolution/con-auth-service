const path = require("path");
const dotenv = require("dotenv");

// Load both environment files
dotenv.config({ path: path.resolve(__dirname, "../../.env.common") });
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

(async () => {
  try {
    await prisma.$connect();
    console.log("✅ Prisma connected successfully");
  } catch (error) {
    console.error("❌ Error connecting to Prisma:", error);
  }
})();

module.exports = prisma;
