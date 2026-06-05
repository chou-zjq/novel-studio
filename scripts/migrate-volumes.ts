/**
 * 数据迁移脚本：为每部小说创建默认卷，并将现有章节归入
 *
 * 使用方式（需要 Prisma Dev 运行时）：
 *   npx tsx scripts/migrate-volumes.ts
 *
 * 背景：
 *   新增 Volume 模型后，Chapter.volumeId 变为必填。
 *   现有章节没有 volumeId，需要先创建默认卷再分配。
 *   类似阶段 4.7 的 Timeline 默认年号迁移。
 */

import { db } from "../lib/db";

async function migrate() {
  console.log("=== Volume 数据迁移 ===\n");

  // 1. 获取所有小说
  const novels = await db.novel.findMany({
    include: {
      chapters: true,
      volumes: { select: { id: true } },
    },
  });

  console.log(`找到 ${novels.length} 部小说\n`);

  for (const novel of novels) {
    // 2. 如果已有卷，跳过创建默认卷
    if (novel.volumes.length > 0) {
      console.log(`[${novel.title}] 已有 ${novel.volumes.length} 个卷，跳过默认卷创建`);
    } else {
      // 3. 创建默认卷 "第一卷"
      await db.volume.create({
        data: {
          title: "第一卷",
          order: 0,
          novelId: novel.id,
        },
      });
      console.log(`[${novel.title}] 创建默认卷 "第一卷"`);
    }

    // 4. 获取默认卷（刚创建的或第一个存在的）
    const defaultVolume = await db.volume.findFirst({
      where: { novelId: novel.id },
      orderBy: { order: "asc" },
    });

    if (!defaultVolume) {
      console.log(`[${novel.title}] ⚠️ 未找到默认卷，跳过章节迁移`);
      continue;
    }

    // 5. 将未归属的章节归入默认卷
    const orphanChapters = novel.chapters.filter(
      (ch) => (ch as any).volumeId == null
    );

    if (orphanChapters.length > 0) {
      await db.chapter.updateMany({
        where: {
          novelId: novel.id,
          id: { in: orphanChapters.map((ch) => ch.id) },
        },
        data: {
          volumeId: defaultVolume.id,
        },
      });
      console.log(
        `[${novel.title}] ${orphanChapters.length} 个章节 → 归入 "${defaultVolume.title}"`
      );
    } else {
      console.log(`[${novel.title}] 所有章节已归属卷`);
    }

    console.log();
  }

  console.log("=== 迁移完成 ===");
}

migrate()
  .catch((e) => {
    console.error("迁移失败:", e);
    process.exit(1);
  })
  .finally(() => process.exit(0));
