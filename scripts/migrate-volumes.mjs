/**
 * Data migration: Create default volume for each novel, assign existing chapters.
 * Uses raw SQL via pg driver to avoid TypeScript import issues.
 * Run: node scripts/migrate-volumes.mjs
 */

import pg from "pg";

const { Pool } = pg;
const db = new Pool({
  connectionString: process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:51214/template1?sslmode=disable",
});

async function migrate() {
  console.log("=== Volume Data Migration ===\n");

  // 1. Get all novels
  const { rows: novels } = await db.query(`SELECT id, title FROM "Novel"`);
  console.log(`Found ${novels.length} novel(s)\n`);

  for (const novel of novels) {
    // 2. Check if volume exists for this novel
    const { rows: volumes } = await db.query(
      `SELECT id, title FROM "Volume" WHERE "novelId" = $1 ORDER BY "order" ASC`,
      [novel.id]
    );

    let defaultVolume;
    if (volumes.length > 0) {
      console.log(`[${novel.title}] Already has ${volumes.length} volume(s), skipping creation`);
      defaultVolume = volumes[0];
    } else {
      const { rows: created } = await db.query(
        `INSERT INTO "Volume" (title, "order", "novelId", "createdAt", "updatedAt")
         VALUES ($1, 0, $2, NOW(), NOW()) RETURNING id, title`,
        ["Diyijuan", novel.id]
      );
      defaultVolume = created[0];
      console.log(`[${novel.title}] Created default volume "${defaultVolume.title}"`);
    }

    // 3. Assign orphan chapters (volumeId IS NULL) to default volume
    const { rowCount } = await db.query(
      `UPDATE "Chapter" SET "volumeId" = $1 WHERE "novelId" = $2 AND "volumeId" IS NULL`,
      [defaultVolume.id, novel.id]
    );

    if (rowCount > 0) {
      console.log(`[${novel.title}] ${rowCount} chapter(s) -> "${defaultVolume.title}"`);
    } else {
      console.log(`[${novel.title}] All chapters already assigned`);
    }
    console.log();
  }

  console.log("=== Migration Complete ===");
  await db.end();
}

migrate().catch((e) => {
  console.error("Migration failed:", e);
  process.exit(1);
});
