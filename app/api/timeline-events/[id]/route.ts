import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/timeline-events/[id] — 获取单个时间线事件
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const event = await db.timelineEvent.findUnique({
    where: { id: parseInt(id) },
    include: { timeline: { select: { id: true, name: true } } },
  });

  if (!event) {
    return NextResponse.json({ error: "事件不存在" }, { status: 404 });
  }

  return NextResponse.json(event);
}

// PUT /api/timeline-events/[id] — 更新时间线事件
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const eventId = parseInt(id);

  const existing = await db.timelineEvent.findUnique({
    where: { id: eventId },
  });
  if (!existing) {
    return NextResponse.json({ error: "事件不存在" }, { status: 404 });
  }

  const body = await request.json();
  const { title, description, year, month, order, timelineId } = body;

  const event = await db.timelineEvent.update({
    where: { id: eventId },
    data: {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(year !== undefined && { year }),
      ...(month !== undefined && { month }),
      ...(order !== undefined && { order }),
      ...(timelineId !== undefined && { timelineId }),
    },
    include: { timeline: { select: { id: true, name: true } } },
  });

  return NextResponse.json(event);
}

// DELETE /api/timeline-events/[id] — 删除时间线事件
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const eventId = parseInt(id);

  const existing = await db.timelineEvent.findUnique({
    where: { id: eventId },
  });
  if (!existing) {
    return NextResponse.json({ error: "事件不存在" }, { status: 404 });
  }

  await db.timelineEvent.delete({ where: { id: eventId } });

  return NextResponse.json({ success: true });
}
