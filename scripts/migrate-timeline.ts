// 数据迁移：为现有小说创建默认年号，并将所有事件归入
import "dotenv/config";
import { PrismaClient } from "../app/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const db = new PrismaClient({ adapter });

async function main() {
  const novels = await db.novel.findMany({
    select: { id: true, title: true },
  });
  console.log(`找到 ${novels.length} 部小说`);

  for (const novel of novels) {
    const timeline = await db.timeline.create({
      data: {
        name: "未分类",
        description: "默认年号（系统自动创建）",
        order: 0,
        novelId: novel.id,
      },
    });
    console.log(`  小说"${novel.title}": 创建默认年号 id=${timeline.id}`);

    const result = await db.timelineEvent.updateMany({
      where: { novelId: novel.id, timelineId: null },
      data: { timelineId: timeline.id },
    });
    console.log(`  → ${result.count} 个事件已归入`);
  }

  console.log("迁移完成！");
  await db.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
