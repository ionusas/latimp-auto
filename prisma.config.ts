import { defineConfig } from "prisma/config";
import dotenv from "dotenv";

// Forțăm citirea din .env.local și .env
dotenv.config({ path: ".env.local" });
dotenv.config();

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: process.env.DATABASE_URL,
  },
});