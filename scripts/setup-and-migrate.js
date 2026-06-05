// 启动 Prisma Dev → 捕获 DATABASE_URL → 执行 db push → 运行迁移
// 使用方式：node scripts/setup-and-migrate.js

const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");

const NODE = "C:/Users/ASUS/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe";
const PRISMA_DIR = "C:/Users/ASUS/Desktop/todo/AI-Novel-Studio";

function runCmd(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      cwd: PRISMA_DIR,
      stdio: ["ignore", "pipe", "pipe"],
      ...opts,
    });
    let stdout = "", stderr = "";
    child.stdout.on("data", (d) => { stdout += d.toString(); process.stdout.write(d); });
    child.stderr.on("data", (d) => { stderr += d.toString(); process.stderr.write(d); });
    child.on("close", (code) => {
      if (code === 0) resolve(stdout);
      else reject(new Error(`${cmd} ${args.join(" ")} exited ${code}\n${stderr}`));
    });
    child.on("error", reject);
  });
}

async function main() {
  console.log("=== AI Novel Studio — 一键迁移 ===\n");

  // Step 1: Start Prisma Dev in background to get DB
  console.log("[1/4] 启动 Prisma Dev（后台提供数据库）...");
  const prismaDev = spawn(NODE, [
    path.join(PRISMA_DIR, "node_modules/prisma/build/index.js"),
    "dev"
  ], {
    cwd: PRISMA_DIR,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env },
  });

  // Wait for Prisma Dev to output the DATABASE_URL
  let dbUrl = null;
  const devOutput = [];
  prismaDev.stdout.on("data", (d) => {
    const text = d.toString();
    devOutput.push(text);
    process.stdout.write("[prisma-dev] " + text);
    // Try to extract DATABASE_URL from output
    const match = text.match(/postgresql:\/\/[^\s]+/);
    if (match) dbUrl = match[0];
  });
  prismaDev.stderr.on("data", (d) => {
    const text = d.toString();
    devOutput.push(text);
    process.stderr.write("[prisma-dev-err] " + text);
    const match = text.match(/postgresql:\/\/[^\s]+/);
    if (match) dbUrl = match[0];
  });

  // Wait up to 30 seconds for the URL
  const startTime = Date.now();
  while (!dbUrl && Date.now() - startTime < 30000) {
    await new Promise(r => setTimeout(r, 1000));
  }

  if (!dbUrl) {
    console.log("\n⚠️ 无法获取 Prisma Dev 的数据库 URL。");
    console.log("请在本地终端手动运行：");
    console.log("  1. npm run dev          （启动项目）");
    console.log("  2. npx prisma db push   （推送 schema）");
    console.log("  3. npx tsx scripts/migrate-volumes.ts");
    prismaDev.kill();
    process.exit(1);
  }

  console.log(`\n✅ 数据库 URL: ${dbUrl}\n`);

  // Step 2: Push schema
  console.log("[2/4] 推送 Prisma Schema...");
  try {
    await runCmd(NODE, [
      path.join(PRISMA_DIR, "node_modules/prisma/build/index.js"),
      "db", "push", "--accept-data-loss"
    ], {
      env: { ...process.env, DATABASE_URL: dbUrl },
    });
    console.log("✅ Schema 推送完成\n");
  } catch (e) {
    console.error("❌ Schema 推送失败:", e.message);
    prismaDev.kill();
    process.exit(1);
  }

  // Step 3: Run migration
  console.log("[3/4] 运行数据迁移...");
  try {
    // Write a temp env file with the URL
    fs.writeFileSync(path.join(PRISMA_DIR, ".env.migration"), `DATABASE_URL="${dbUrl}"\n`);

    await runCmd(NODE, [
      "--import", "tsx",
      path.join(PRISMA_DIR, "scripts/migrate-volumes.ts")
    ], {
      env: { ...process.env, DATABASE_URL: dbUrl },
    });
    console.log("✅ 数据迁移完成\n");
  } catch (e) {
    console.error("❌ 迁移失败:", e.message);
    prismaDev.kill();
    process.exit(1);
  }

  // Step 4: Make volumeId required and push again
  console.log("[4/4] 锁定 volumeId 为必填...");
  const schemaPath = path.join(PRISMA_DIR, "prisma/schema.prisma");
  let schema = fs.readFileSync(schemaPath, "utf-8");
  schema = schema.replace(
    /volumeId\s+Int\?/,
    "volumeId  Int"
  );
  schema = schema.replace(
    /volume\s+Volume\?\s+@relation\(fields: \[volumeId\], references: \[id\], onDelete: SetNull\)/,
    "volume    Volume   @relation(fields: [volumeId], references: [id], onDelete: Cascade)"
  );
  fs.writeFileSync(schemaPath, schema);
  console.log("✅ Schema 已更新为 volumeId 必填\n");

  // Push again
  try {
    await runCmd(NODE, [
      path.join(PRISMA_DIR, "node_modules/prisma/build/index.js"),
      "db", "push", "--accept-data-loss"
    ], {
      env: { ...process.env, DATABASE_URL: dbUrl },
    });
    console.log("✅ Schema 再次推送完成\n");
  } catch (e) {
    console.error("❌ 最终推送失败:", e.message);
    prismaDev.kill();
    process.exit(1);
  }

  // Done
  console.log("=== 🎉 迁移全部完成！===");
  console.log("Prisma Dev 仍在后台运行（端口 51214）");
  console.log("现在可以启动 Next.js: npm run next\n");

  // Keep prisma dev running
  process.on("exit", () => prismaDev.kill());
}

main().catch((e) => {
  console.error("Fatal:", e);
  process.exit(1);
});
