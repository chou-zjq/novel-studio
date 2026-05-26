import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/novels/[id]/timeline-events — 获取时间线事件列表
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const novelId = parseInt(id);

  const novel = await db.novel.findUnique({ where: { id: novelId } });
  if (!novel) {
    return NextResponse.json({ error: "小说不存在" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const yearParam = searchParams.get("year");
  const timelineIdParam = searchParams.get("timelineId");

  const where: { novelId: number; year?: number; timelineId?: number } = { novelId };
  if (yearParam) where.year = parseInt(yearParam);
  if (timelineIdParam) where.timelineId = parseInt(timelineIdParam);

  const events = await db.timelineEvent.findMany({
    where,
    include: { timeline: { select: { id: true, name: true, order: true } } },
    orderBy: [
      { timeline: { order: "asc" } },
      { year: "asc" },
      { month: "asc" },
      { order: "asc" },
      { createdAt: "asc" },
    ],
  });

  return NextResponse.json(events);
}

// POST /api/novels/[id]/timeline-events — 创建时间线事件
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
  const { title, description, year, month, order, timelineId } = body;

  if (!title || typeof title !== "string") {
    return NextResponse.json(
      { error: "事件标题不能为空" },
      { status: 400 }
    );
  }

  if (typeof year !== "number" || isNaN(year)) {
    return NextResponse.json(
      { error: "年份不能为空" },
      { status: 400 }
    );
  }

  if (typeof timelineId !== "number" || isNaN(timelineId)) {
    return NextResponse.json(
      { error: "所属年号不能为空" },
      { status: 400 }
    );
  }

  const event = await db.timelineEvent.create({
    data: {
      title,
      description: description || null,
      year,
      month: typeof month === "number" && month >= 1 && month <= 12 ? month : null,
      order: typeof order === "number" ? order : 0,
      timelineId,
      novelId,
    },
    include: { timeline: { select: { id: true, name: true } } },
  });

  return NextResponse.json(event, { status: 201 });
}
