#!/usr/bin/env node

/**
 * Seed Sample Data Script
 * 
 * This script is a wrapper for the Prisma seed script.
 * To seed the database, run:
 * 
 *   cd api && npm run prisma:seed
 * 
 * Or directly:
 * 
 *   cd api && npx tsx prisma/seed.ts
 */

console.log('Seeding sample data...');
console.log('');
console.log('To seed the database, run:');
console.log('  cd api && npm run prisma:seed');
console.log('');
console.log('Or:');
console.log('  cd api && npx tsx prisma/seed.ts');
console.log('');
console.log('Make sure DATABASE_URL is set in your environment or .env file.');
process.exit(0);

