// Creates the admin account. Run with: npx prisma db seed
// Safe to run more than once: it updates the admin instead of making a copy.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Admin username and password come from .env
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "changeme123";

  // Hash the password before saving it
  const passwordHash = await bcrypt.hash(password, 10);

  // Create the admin, or update it if it already exists
  const admin = await prisma.user.upsert({
    where: { username },
    update: { passwordHash, role: "admin" },
    create: { username, passwordHash, role: "admin" },
  });

  console.log(`Admin account ready: ${admin.username}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());