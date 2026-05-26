import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/novels/[id]/world-settings — 获取世界观设定列表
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

  const settings = await db.worldSetting.findMany({
    where: { novelId },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(settings);
}

// POST /api/novels/[id]/world-settings — 创建世界观设定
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
  const { name, description, parentId } = body;

  if (!name || typeof name !== "string") {
    return NextResponse.json(
      { error: "设定名称不能为空" },
      { status: 400 }
    );
  }

  const setting = await db.worldSetting.create({
    data: {
      name,
      description: description || null,
      parentId: parentId || null,
      novelId,
    },
  });

  return NextResponse.json(setting, { status: 201 });
}
