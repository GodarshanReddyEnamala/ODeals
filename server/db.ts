import dotenv from 'dotenv';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from "@shared/schema";

// Load environment variables if not already loaded
dotenv.config();

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Please set your Supabase database connection string in the .env file.",
  );
}

// Create the postgres client
const client = postgres(process.env.DATABASE_URL, {
  max: 1, // Limit connection pool size for serverless environments
});

export const db = drizzle(client, { schema });