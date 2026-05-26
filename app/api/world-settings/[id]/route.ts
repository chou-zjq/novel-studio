import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/world-settings/[id] — 获取单个世界观设定
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const setting = await db.worldSetting.findUnique({
    where: { id: parseInt(id) },
  });

  if (!setting) {
    return NextResponse.json({ error: "设定不存在" }, { status: 404 });
  }

  return NextResponse.json(setting);
}

// PUT /api/world-settings/[id] — 更新世界观设定
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const settingId = parseInt(id);

  const existing = await db.worldSetting.findUnique({
    where: { id: settingId },
  });
  if (!existing) {
    return NextResponse.json({ error: "设定不存在" }, { status: 404 });
  }

  const body = await request.json();
  const { name, description, parentId } = body;

  const setting = await db.worldSetting.update({
    where: { id: settingId },
    data: {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(parentId !== undefined && { parentId }),
    },
  });

  return NextResponse.json(setting);
}

// DELETE /api/world-settings/[id] — 删除世界观设定
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const settingId = parseInt(id);

  const existing = await db.worldSetting.findUnique({
    where: { id: settingId },
  });
  if (!existing) {
    return NextResponse.json({ error: "设定不存在" }, { status: 404 });
  }

  await db.worldSetting.delete({ where: { id: settingId } });

  return NextResponse.json({ success: true });
}
