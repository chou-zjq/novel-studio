import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// DELETE /api/world-settings/batch — 批量删除世界观设定
export async function DELETE(request: NextRequest) {
  const body = await request.json();
  const { ids } = body;

  if (!Array.isArray(ids) || ids.length === 0) {
    return NextResponse.json(
      { error: "请提供要删除的设定 ID 列表" },
      { status: 400 }
    );
  }

  const numericIds = ids.map(Number).filter((n) => !isNaN(n));

  if (numericIds.length === 0) {
    return NextResponse.json({ error: "ID 列表无效" }, { status: 400 });
  }

  await db.worldSetting.deleteMany({
    where: { id: { in: numericIds } },
  });

  return NextResponse.json({ success: true, deleted: numericIds.length });
}
