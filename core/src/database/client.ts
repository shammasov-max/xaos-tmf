import { PrismaClient } from '../generated/prisma';

// Create a global variable to store the Prisma client instance
declare global {
  var __prisma: PrismaClient | undefined;
}

// Create or reuse Prisma client instance
export const prisma = global.__prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['warn', 'error'],
  errorFormat: 'pretty'
});

// In development, store the client in global to prevent creating multiple instances
if (process.env.NODE_ENV === 'development') {
  global.__prisma = prisma;
}

// Graceful shutdown handler
export const disconnectPrisma = async () => {
  await prisma.$disconnect();
};

// Database health check
export const checkDatabaseConnection = async (): Promise<boolean> => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
};

// Note: Connection event handlers removed to avoid compatibility issues

export default prisma;