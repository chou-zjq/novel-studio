import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { analyzeChapterContent, getAIConfig } from "@/lib/ai";

// POST /api/novels/[id]/analyze — 触发 AI 分析
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const novelId = parseInt(id);
  const body = await request.json();
  const { chapterId } = body;

  if (!chapterId) {
    return NextResponse.json({ error: "请指定 chapterId" }, { status: 400 });
  }

  // 加载章节
  const chapter = await db.chapter.findUnique({
    where: { id: chapterId },
    include: { volume: { select: { title: true } } },
  });
  if (!chapter || chapter.novelId !== novelId) {
    return NextResponse.json({ error: "章节不存在" }, { status: 404 });
  }
  if (!chapter.content) {
    return NextResponse.json({ error: "章节内容为空" }, { status: 400 });
  }

  // 检查 AI 配置
  const config = getAIConfig();
  if (!config.enabled) {
    return NextResponse.json(
      { error: "AI_API_KEY 未配置。请在 .env 中设置 AI_API_KEY。" },
      { status: 503 }
    );
  }

  // 收集已知实体供 AI 上下文（含完整属性用于冲突检测）
  const [characters, locations, organizations, worldSettings, relations, timelineEvents] = await Promise.all([
    db.character.findMany({
      where: { novelId },
      select: { id: true, name: true, alignment: true, personalityTags: true },
    }),
    db.location.findMany({ where: { novelId }, select: { id: true, name: true } }),
    db.organization.findMany({ where: { novelId }, select: { id: true, name: true } }),
    db.worldSetting.findMany({ where: { novelId }, select: { id: true, name: true } }),
    db.characterRelation.findMany({
      where: { novelId },
      include: { characterA: { select: { name: true } }, characterB: { select: { name: true } } },
    }),
    db.timelineEvent.findMany({
      where: { novelId },
      select: { title: true, year: true },
      orderBy: { year: "asc" },
    }),
  ]);

  try {
    // 调用 AI
    const result = await analyzeChapterContent(chapter.content, chapter.title, {
      knownCharacters: characters,
      knownLocations: locations,
      knownOrganizations: organizations,
      knownWorldSettings: worldSettings,
      knownRelations: relations.map((r) => ({
        from: r.characterA.name,
        to: r.characterB.name,
        type: r.relationType,
      })),
      previousEvents: timelineEvents.map((e) => ({ title: e.title, year: e.year })),
    });

    // 将分析结果写入 PendingConfirmation 表
    const inserts: any[] = [];

    for (const item of result.new_characters) {
      inserts.push({
        novelId,
        chapterId,
        type: "CHARACTER",
        data: JSON.stringify(item),
        status: "PENDING",
      });
    }
    for (const item of result.new_relationships) {
      inserts.push({
        novelId,
        chapterId,
        type: "RELATION",
        data: JSON.stringify(item),
        status: "PENDING",
      });
    }
    for (const item of result.character_features) {
      inserts.push({
        novelId,
        chapterId,
        type: "CHARACTER_FEATURE",
        data: JSON.stringify(item),
        status: "PENDING",
      });
    }
    for (const item of result.new_locations) {
      inserts.push({
        novelId,
        chapterId,
        type: "LOCATION",
        data: JSON.stringify(item),
        status: "PENDING",
      });
    }
    for (const item of result.new_organizations) {
      inserts.push({
        novelId,
        chapterId,
        type: "ORGANIZATION",
        data: JSON.stringify(item),
        status: "PENDING",
      });
    }
    for (const item of result.new_events) {
      inserts.push({
        novelId,
        chapterId,
        type: "EVENT",
        data: JSON.stringify(item),
        status: "PENDING",
      });
    }
    for (const item of result.conflicts) {
      inserts.push({
        novelId,
        chapterId,
        type: "CONFLICT",
        data: JSON.stringify(item),
        status: "PENDING",
      });
    }
    for (const item of result.world_setting_refs) {
      inserts.push({
        novelId,
        chapterId,
        type: "WORLD_SETTING_REF",
        data: JSON.stringify(item),
        status: "PENDING",
      });
    }

    // 批量插入，如果没有新发现则跳过
    if (inserts.length > 0) {
      await db.pendingConfirmation.createMany({ data: inserts });
    }

    // 汇总
    return NextResponse.json({
      success: true,
      summary: {
        new_characters: result.new_characters.length,
        new_relationships: result.new_relationships.length,
        character_features: result.character_features.length,
        new_locations: result.new_locations.length,
        new_organizations: result.new_organizations.length,
        new_events: result.new_events.length,
        world_setting_refs: result.world_setting_refs.length,
        conflicts: result.conflicts.length,
        total: inserts.length,
      },
    });
  } catch (error: any) {
    console.error("AI analysis failed:", error);
    const message = error.message?.includes("AI API error")
      ? "AI 服务暂时不可用，请稍后重试"
      : "AI 分析失败，请检查网络连接和 API 配置";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
