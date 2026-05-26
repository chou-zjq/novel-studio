import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/novels/[id] — 获取单本小说
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const novel = await db.novel.findUnique({
    where: { id: parseInt(id) },
  });

  if (!novel) {
    return NextResponse.json({ error: "小说不存在" }, { status: 404 });
  }

  return NextResponse.json(novel);
}

// PUT /api/novels/[id] — 更新小说
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const novelId = parseInt(id);

  const existing = await db.novel.findUnique({ where: { id: novelId } });
  if (!existing) {
    return NextResponse.json({ error: "小说不存在" }, { status: 404 });
  }

  const body = await request.json();
  const { title, description } = body;

  const novel = await db.novel.update({
    where: { id: novelId },
    data: {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
    },
  });

  return NextResponse.json(novel);
}

// DELETE /api/novels/[id] — 删除小说
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const novelId = parseInt(id);

  const existing = await db.novel.findUnique({ where: { id: novelId } });
  if (!existing) {
    return NextResponse.json({ error: "小说不存在" }, { status: 404 });
  }

  await db.novel.delete({ where: { id: novelId } });

  return NextResponse.json({ success: true });
}
