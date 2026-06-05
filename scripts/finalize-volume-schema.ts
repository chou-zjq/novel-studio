/**
 * 将 schema 中的 volumeId 从可选改为必填，并推送数据库。
 * 在 migrate-volumes.ts 之后运行。
 */
import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

const schemaPath = path.join(__dirname, "..", "prisma", "schema.prisma");
let schema = fs.readFileSync(schemaPath, "utf-8");
const original = schema;

// 替换 Chapter 模型中的 volumeId 和 volume 关系
schema = schema.replace(
  /volumeId\s+Int\?/,
  "volumeId  Int"
);
schema = schema.replace(
  /volume\s+Volume\?\s+@relation\(fields: \[volumeId\], references: \[id\], onDelete: SetNull\)/,
  "volume    Volume   @relation(fields: [volumeId], references: [id], onDelete: Cascade)"
);

if (schema === original) {
  console.log("⚠️ Schema 已经是最终状态，无需修改。");
} else {
  fs.writeFileSync(schemaPath, schema);
  console.log("✅ Schema 已更新：volumeId 必填 + onDelete: Cascade");
}

// 推送
console.log("推送最终 Schema...");
execSync("npx prisma db push --accept-data-loss", {
  stdio: "inherit",
  cwd: path.join(__dirname, ".."),
});
console.log("✅ 最终推送完成");
