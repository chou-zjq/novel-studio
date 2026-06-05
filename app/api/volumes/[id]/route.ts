import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/volumes/[id] — 获取单个卷（含章节列表）
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const volume = await db.volume.findUnique({
    where: { id: parseInt(id) },
    include: {
      chapters: {
        orderBy: { order: "asc" },
        select: { id: true, title: true, order: true },
      },
    },
  });

  if (!volume) {
    return NextResponse.json({ error: "卷不存在" }, { status: 404 });
  }

  return NextResponse.json(volume);
}

// PUT /api/volumes/[id] — 更新卷
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const volumeId = parseInt(id);

  const existing = await db.volume.findUnique({ where: { id: volumeId } });
  if (!existing) {
    return NextResponse.json({ error: "卷不存在" }, { status: 404 });
  }

  const body = await request.json();
  const { title, order } = body;

  if (title !== undefined && (typeof title !== "string" || !title.trim())) {
    return NextResponse.json(
      { error: "卷标题不能为空" },
      { status: 400 }
    );
  }

  const volume = await db.volume.update({
    where: { id: volumeId },
    data: {
      ...(title !== undefined && { title }),
      ...(order !== undefined && { order }),
    },
  });

  return NextResponse.json(volume);
}

// DELETE /api/volumes/[id] — 删除卷（Cascade 删除其下所有章节）
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const volumeId = parseInt(id);

  const existing = await db.volume.findUnique({ where: { id: volumeId } });
  if (!existing) {
    return NextResponse.json({ error: "卷不存在" }, { status: 404 });
  }

  // 级联删除：卷 + 其下所有章节（由 schema onDelete: Cascade 保障）
  await db.volume.delete({ where: { id: volumeId } });

  return NextResponse.json({ success: true });
}
