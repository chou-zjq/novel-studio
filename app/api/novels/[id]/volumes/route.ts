import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/novels/[id]/volumes — 获取卷列表（按 order 排序，含章节数量）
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

  const volumes = await db.volume.findMany({
    where: { novelId },
    orderBy: { order: "asc" },
    include: {
      chapters: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          title: true,
          order: true,
          status: true,
          targetWordCount: true,
        },
      },
    },
  });

  return NextResponse.json(volumes);
}

// POST /api/novels/[id]/volumes — 创建卷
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
  const { title, order } = body;

  if (!title || typeof title !== "string") {
    return NextResponse.json(
      { error: "卷标题不能为空" },
      { status: 400 }
    );
  }

  // 自动计算 order（如果未提供，插入到末尾）
  const finalOrder =
    typeof order === "number"
      ? order
      : (await db.volume.count({ where: { novelId } }));

  const volume = await db.volume.create({
    data: {
      title,
      order: finalOrder,
      novelId,
    },
  });

  return NextResponse.json(volume, { status: 201 });
}
