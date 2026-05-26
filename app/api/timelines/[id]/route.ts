import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const timeline = await db.timeline.findUnique({
    where: { id: parseInt(id) },
  });

  if (!timeline) {
    return NextResponse.json({ error: "年号不存在" }, { status: 404 });
  }

  return NextResponse.json(timeline);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const timelineId = parseInt(id);

  const existing = await db.timeline.findUnique({
    where: { id: timelineId },
  });
  if (!existing) {
    return NextResponse.json({ error: "年号不存在" }, { status: 404 });
  }

  const body = await request.json();
  const { name, description, order } = body;

  const timeline = await db.timeline.update({
    where: { id: timelineId },
    data: {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(order !== undefined && { order }),
    },
  });

  return NextResponse.json(timeline);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const timelineId = parseInt(id);

  const existing = await db.timeline.findUnique({
    where: { id: timelineId },
  });
  if (!existing) {
    return NextResponse.json({ error: "年号不存在" }, { status: 404 });
  }

  await db.timeline.delete({ where: { id: timelineId } });

  return NextResponse.json({ success: true });
}
