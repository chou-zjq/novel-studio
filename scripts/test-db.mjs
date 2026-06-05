import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client.js";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:51214/template1?sslmode=disable",
});
const db = new PrismaClient({ adapter });

try {
  const novels = await db.novel.findMany({ take: 1 });
  console.log("OK: findMany works, found", novels.length, "novel(s)");
  if (novels.length > 0) {
    console.log("First novel:", novels[0].title);
  }
  // Test Volume model
  const volumes = await db.volume.findMany();
  console.log("Volumes:", volumes.length);
} catch (e) {
  console.error("ERROR:", e.message);
} finally {
  await db.$disconnect();
}
