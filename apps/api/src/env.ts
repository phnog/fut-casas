import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  DATABASE_URL: z.string().min(1),
  APP_PASSWORD: z.string().min(8),
  JWT_SECRET: z.string().min(32),
});

export const env = schema.parse(process.env);
