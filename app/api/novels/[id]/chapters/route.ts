import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/novels/[id]/chapters — 获取章节列表
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const novelId = parseInt(id);

  const novel = await db.novel.findUnique({ where: { id: novelId } });
  if (!novel) {
    return NextResponse.json({ error: "小说不存在" }, { status: 404 });
  }

  const chapters = await db.chapter.findMany({
    where: { novelId },
    orderBy: { order: "asc" },
  });

  return NextResponse.json(chapters);
}

// POST /api/novels/[id]/chapters — 创建章节
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const novelId = parseInt(id);

  const novel = await db.novel.findUnique({ where: { id: novelId } });
  if (!novel) {
    return NextResponse.json({ error: "小说不存在" }, { status: 404 });
  }

  const body = await request.json();
  const { title, content, order, volumeId } = body;

  if (!title || typeof title !== "string") {
    return NextResponse.json(
      { error: "章节标题不能为空" },
      { status: 400 }
    );
  }

  if (!volumeId || typeof volumeId !== "number") {
    return NextResponse.json(
      { error: "请选择所属卷" },
      { status: 400 }
    );
  }

  // 验证卷存在且属于该小说
  const volume = await db.volume.findUnique({ where: { id: volumeId } });
  if (!volume || volume.novelId !== novelId) {
    return NextResponse.json(
      { error: "所选卷不存在" },
      { status: 400 }
    );
  }

  const chapter = await db.chapter.create({
    data: {
      title,
      content: content || null,
      order: typeof order === "number" ? order : 0,
      volumeId,
      novelId,
    },
  });

  return NextResponse.json(chapter, { status: 201 });
}
