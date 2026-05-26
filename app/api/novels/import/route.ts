import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "无效的 JSON 数据" }, { status: 400 });
  }

  const { novel: novelData, characters, characterRelations, worldSettings, chapters, timelines } = body;

  if (!novelData?.title) {
    return NextResponse.json({ error: "缺少小说标题" }, { status: 400 });
  }

  // Create novel
  const novel = await db.novel.create({
    data: {
      title: novelData.title,
      description: novelData.description || null,
    },
  });

  const charIdMap = new Map<number, number>();

  // Import characters
  if (Array.isArray(characters)) {
    for (const c of characters) {
      const created = await db.character.create({
        data: {
          name: c.name || "未命名",
          personalityTags: c.personalityTags || null,
          alignment: c.alignment || null,
          backstory: c.backstory || null,
          novelId: novel.id,
        },
      });
      charIdMap.set(c.id, created.id);
    }
  }

  // Import character relations
  if (Array.isArray(characterRelations)) {
    for (const r of characterRelations) {
      const aId = charIdMap.get(r.characterAId);
      const bId = charIdMap.get(r.characterBId);
      if (!aId || !bId) continue;

      // Check uniqueness
      const existing = await db.characterRelation.findFirst({
        where: {
          novelId: novel.id,
          characterAId: aId,
          characterBId: bId,
        },
      });
      if (existing) continue;

      await db.characterRelation.create({
        data: {
          characterAId: aId,
          characterBId: bId,
          relationType: r.relationType || "其他",
          description: r.description || null,
          novelId: novel.id,
        },
      });
    }
  }

  // Import world settings
  const wsIdMap = new Map<number, number>();
  if (Array.isArray(worldSettings)) {
    for (const ws of worldSettings) {
      const created = await db.worldSetting.create({
        data: {
          name: ws.name || "未命名",
          description: ws.description || null,
          novelId: novel.id,
          // parentId will be set in second pass
        },
      });
      wsIdMap.set(ws.id, created.id);
    }

    // Second pass: set parentId
    for (const ws of worldSettings) {
      if (ws.parentId && wsIdMap.has(ws.parentId)) {
        const newId = wsIdMap.get(ws.id);
        const newParentId = wsIdMap.get(ws.parentId);
        if (newId && newParentId) {
          await db.worldSetting.update({
            where: { id: newId },
            data: { parentId: newParentId },
          });
        }
      }
    }
  }

  // Import chapters
  if (Array.isArray(chapters)) {
    for (const ch of chapters) {
      await db.chapter.create({
        data: {
          title: ch.title || "未命名",
          content: ch.content || null,
          order: ch.order ?? 0,
          novelId: novel.id,
        },
      });
    }
  }

  // Import timelines and events
  if (Array.isArray(timelines)) {
    for (const tl of timelines) {
      const timeline = await db.timeline.create({
        data: {
          name: tl.name || "未命名",
          description: tl.description || null,
          order: tl.order ?? 0,
          novelId: novel.id,
        },
      });

      if (Array.isArray(tl.events)) {
        for (const ev of tl.events) {
          await db.timelineEvent.create({
            data: {
              title: ev.title || "未命名",
              description: ev.description || null,
              year: ev.year ?? null,
              month: ev.month ?? null,
              order: ev.order ?? 0,
              timelineId: timeline.id,
              novelId: novel.id,
            },
          });
        }
      }
    }
  }

  return NextResponse.json({ id: novel.id, title: novel.title }, { status: 201 });
}
