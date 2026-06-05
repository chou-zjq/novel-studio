import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "无效的 JSON 数据" }, { status: 400 });
  }

  const { novel: novelData, characters, characterRelations, worldSettings, volumes, chapters, timelines, locations, organizations } = body;

  if (!novelData?.title) {
    return NextResponse.json({ error: "缺少小说标题" }, { status: 400 });
  }

  // 去重检测：同名小说已存在时返回提示
  const existing = await db.novel.findFirst({
    where: { title: novelData.title },
    select: { id: true, title: true },
  });
  if (existing) {
    return NextResponse.json(
      {
        error: "同名小说已存在",
        existingId: existing.id,
        detail: `小说「${existing.title}」已导入过（ID: ${existing.id}）。如需重新导入，请先删除旧项目。`,
      },
      { status: 409 }
    );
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

  // Import volumes
  const volIdMap = new Map<number, number>();
  if (Array.isArray(volumes)) {
    for (const v of volumes) {
      const created = await db.volume.create({
        data: {
          title: v.title || "未命名",
          order: v.order ?? 0,
          novelId: novel.id,
        },
      });
      volIdMap.set(v.id, created.id);
    }
  }

  // 如果没有导入卷，创建默认卷
  if (volIdMap.size === 0) {
    const defaultVol = await db.volume.create({
      data: { title: "默认卷", order: 0, novelId: novel.id },
    });
    volIdMap.set(-1, defaultVol.id); // 哨兵映射
  }

  // Import chapters
  if (Array.isArray(chapters)) {
    for (const ch of chapters) {
      // 优先使用导入数据中的 volumeId 映射，否则使用默认卷
      const mappedVolumeId = ch.volumeId && volIdMap.has(ch.volumeId)
        ? volIdMap.get(ch.volumeId)!
        : volIdMap.get(-1)!;

      await db.chapter.create({
        data: {
          title: ch.title || "未命名",
          content: ch.content || null,
          order: ch.order ?? 0,
          volumeId: mappedVolumeId,
          novelId: novel.id,
        },
      });
    }
  }

  // Import locations
  if (Array.isArray(locations)) {
    for (const loc of locations) {
      await db.location.create({
        data: {
          name: loc.name || "未命名",
          description: loc.description || null,
          type: loc.type || null,
          novelId: novel.id,
        },
      });
    }
  }

  // Import organizations
  if (Array.isArray(organizations)) {
    for (const org of organizations) {
      await db.organization.create({
        data: {
          name: org.name || "未命名",
          description: org.description || null,
          type: org.type || null,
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
