import { PrismaClient } from "@prisma/client";

// One shared database connection for the whole server
export const prisma = new PrismaClient();