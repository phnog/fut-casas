import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    // Migrations usam a conexão direta (ou pooler em modo sessão).
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
});
