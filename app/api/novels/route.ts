import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/novels — 获取所有小说列表
export async function GET() {
  const novels = await db.novel.findMany({
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json(novels);
}

// POST /api/novels — 创建新小说
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { title, description } = body;

  if (!title || typeof title !== "string") {
    return NextResponse.json(
      { error: "标题不能为空" },
      { status: 400 }
    );
  }

  const novel = await db.novel.create({
    data: {
      title,
      description: description || null,
    },
  });

  return NextResponse.json(novel, { status: 201 });
}
