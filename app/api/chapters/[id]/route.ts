import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/chapters/[id] — 获取单个章节
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const chapter = await db.chapter.findUnique({
    where: { id: parseInt(id) },
  });

  if (!chapter) {
    return NextResponse.json({ error: "章节不存在" }, { status: 404 });
  }

  return NextResponse.json(chapter);
}

// PUT /api/chapters/[id] — 更新章节
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const chapterId = parseInt(id);

  const existing = await db.chapter.findUnique({ where: { id: chapterId } });
  if (!existing) {
    return NextResponse.json({ error: "章节不存在" }, { status: 404 });
  }

  const body = await request.json();
  const { title, content, order, volumeId, targetWordCount, status } = body;

  const chapter = await db.chapter.update({
    where: { id: chapterId },
    data: {
      ...(title !== undefined && { title }),
      ...(content !== undefined && { content }),
      ...(order !== undefined && { order }),
      ...(volumeId !== undefined && { volumeId }),
      ...(targetWordCount !== undefined && { targetWordCount }),
      ...(status !== undefined && { status }),
    },
  });

  return NextResponse.json(chapter);
}

// DELETE /api/chapters/[id] — 删除章节
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const chapterId = parseInt(id);

  const existing = await db.chapter.findUnique({ where: { id: chapterId } });
  if (!existing) {
    return NextResponse.json({ error: "章节不存在" }, { status: 404 });
  }

  await db.chapter.delete({ where: { id: chapterId } });

  return NextResponse.json({ success: true });
}
