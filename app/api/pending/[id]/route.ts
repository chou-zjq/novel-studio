import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// PUT /api/pending/[id] — 确认/拒绝/合并单条建议
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const pid = parseInt(id);
  const body = await request.json();
  const { action } = body; // "CONFIRMED" | "REJECTED" | "MERGED"

  if (!["CONFIRMED", "REJECTED", "MERGED"].includes(action)) {
    return NextResponse.json({ error: "action 必须是 CONFIRMED / REJECTED / MERGED" }, { status: 400 });
  }

  const pending = await db.pendingConfirmation.findUnique({ where: { id: pid } });
  if (!pending) return NextResponse.json({ error: "待确认项不存在" }, { status: 404 });

  // 确认操作：根据类型创建实际实体
  let targetEntityType: string | null = null;
  let targetEntityId: number | null = null;

  if (action === "CONFIRMED") {
    const data = JSON.parse(pending.data);
    try {
      switch (pending.type) {
        case "CHARACTER": {
          const ch = await db.character.create({
            data: {
              name: data.name,
              personalityTags: data.features?.join(", ") || null,
              alignment: data.suggested_alignment || null,
              novelId: pending.novelId,
            },
          });
          targetEntityType = "CHARACTER";
          targetEntityId = ch.id;
          break;
        }
        case "RELATION": {
          // 需要找到涉及的角色 ID
          const charA = await db.character.findFirst({ where: { novelId: pending.novelId, name: data.from } });
          const charB = await db.character.findFirst({ where: { novelId: pending.novelId, name: data.to } });
          if (charA && charB) {
            await db.characterRelation.create({
              data: {
                characterAId: charA.id,
                characterBId: charB.id,
                relationType: data.type,
                novelId: pending.novelId,
              },
            });
            targetEntityType = "CHARACTER_RELATION";
          }
          break;
        }
        case "LOCATION": {
          const loc = await db.location.create({
            data: { name: data.name, type: data.type || null, novelId: pending.novelId },
          });
          targetEntityType = "LOCATION";
          targetEntityId = loc.id;
          break;
        }
        case "ORGANIZATION": {
          const org = await db.organization.create({
            data: { name: data.name, type: data.type || null, novelId: pending.novelId },
          });
          targetEntityType = "ORGANIZATION";
          targetEntityId = org.id;
          break;
        }
        case "CHARACTER_FEATURE": {
          const target = await db.character.findFirst({
            where: { novelId: pending.novelId, name: data.character },
          });
          if (target) {
            const newFeature = data.feature.trim();
            // 特征去重：解析已有标签，忽略大小写和空白差异
            const existingTags = (target.personalityTags || "")
              .split(/[,，、]/)
              .map((t) => t.trim().toLowerCase())
              .filter(Boolean);

            if (existingTags.includes(newFeature.toLowerCase())) {
              // 已存在 → 自动拒绝，不重复添加
              await db.pendingConfirmation.update({
                where: { id: pid },
                data: {
                  status: "REJECTED",
                  confirmedAt: new Date(),
                },
              });
              return NextResponse.json({
                skipped: true,
                reason: `特征"${newFeature}"已存在于角色"${data.character}"的档案中`,
              });
            }

            // 不存在 → 追加
            const merged = target.personalityTags
              ? `${target.personalityTags}, ${newFeature}`
              : newFeature;
            await db.character.update({
              where: { id: target.id },
              data: { personalityTags: merged },
            });
            targetEntityType = "CHARACTER";
            targetEntityId = target.id;
          }
          break;
        }
        case "EVENT": {
          // 找默认年号
          const defaultTimeline = await db.timeline.findFirst({
            where: { novelId: pending.novelId },
            orderBy: { order: "asc" },
          });
          if (defaultTimeline) {
            const ev = await db.timelineEvent.create({
              data: {
                title: data.title,
                year: data.year ?? null,
                month: data.month ?? null,
                timelineId: defaultTimeline.id,
                novelId: pending.novelId,
              },
            });
            targetEntityType = "TIMELINE_EVENT";
            targetEntityId = ev.id;
          }
          break;
        }
        case "WORLD_SETTING_REF": {
          // 世界观引用：创建为根级世界观条目
          const ws = await db.worldSetting.create({
            data: {
              name: data.name,
              description: data.evidence || null,
              novelId: pending.novelId,
            },
          });
          targetEntityType = "WORLD_SETTING";
          targetEntityId = ws.id;
          break;
        }
        default:
          break;
      }
    } catch (e) {
      console.error("Confirm failed:", e);
    }
  }

  const updated = await db.pendingConfirmation.update({
    where: { id: pid },
    data: {
      status: action,
      targetEntityType,
      targetEntityId,
      confirmedAt: new Date(),
    },
  });

  return NextResponse.json(updated);
}
