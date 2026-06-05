import { spawn } from "child_process";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const node = process.execPath;

console.log("=== Novel Studio Dev Server ===");
console.log(`Root: ${root}\n`);

// Start Prisma Dev
const prismaDev = spawn(node, [
  path.join(root, "node_modules/prisma/build/index.js"),
  "dev"
], {
  cwd: root,
  stdio: "inherit",
});

prismaDev.on("error", (err) => console.error("Prisma Dev error:", err));

// Start Next.js
const nextDev = spawn(node, [
  path.join(root, "node_modules/next/dist/bin/next"),
  "dev"
], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, PORT: "3000" },
});

nextDev.on("error", (err) => console.error("Next.js error:", err));

process.on("SIGINT", () => {
  prismaDev.kill();
  nextDev.kill();
  process.exit();
});
