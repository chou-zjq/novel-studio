import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/novels/[id]/pending — 获取待确认项列表（支持 ?type= & ?status= 筛选）
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const novelId = parseInt(id);
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const status = searchParams.get("status") || "PENDING";

  const where: any = { novelId, status };
  if (type) where.type = type;

  const items = await db.pendingConfirmation.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      chapter: { select: { id: true, title: true } },
    },
  });

  return NextResponse.json(items);
}
