import { PrismaClient } from "@prisma/client";

// Single shared Prisma instance (recommended pattern for Node/Express)
const prisma = new PrismaClient();

export default prisma;
