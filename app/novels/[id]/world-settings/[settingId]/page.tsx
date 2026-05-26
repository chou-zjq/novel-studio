import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ChevronRight, Pencil } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function WorldSettingDetailPage({
  params,
}: {
  params: Promise<{ id: string; settingId: string }>;
}) {
  const { id, settingId } = await params;
  const novelId = parseInt(id);

  const setting = await db.worldSetting.findUnique({
    where: { id: parseInt(settingId) },
    include: {
      children: {
        orderBy: { createdAt: "asc" },
        select: { id: true, name: true, description: true },
      },
      parent: {
        select: { id: true, name: true },
      },
    },
  });

  if (!setting || setting.novelId !== novelId) notFound();

  // 构建面包屑：沿着 parent 链向上
  const breadcrumbs: { id: number; name: string }[] = [];
  let current: typeof setting.parent = setting;
  while (current) {
    breadcrumbs.unshift({ id: current.id, name: current.name });
    // 获取上一级 parent — 需要额外查询
    break; // 先只做当前一层，避免 N+1 查询
  }

  // 改为一次性获取所有设定再构建链
  const allSettings = await db.worldSetting.findMany({
    where: { novelId },
    select: { id: true, name: true, parentId: true },
  });

  const settingsMap = new Map(allSettings.map((s) => [s.id, s]));
  const chain: { id: number; name: string }[] = [];
  let cursor: number | null = setting.id;
  while (cursor !== null) {
    const s = settingsMap.get(cursor);
    if (!s) break;
    chain.unshift({ id: s.id, name: s.name });
    cursor = s.parentId;
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      {/* 面包屑 */}
      <nav className="flex items-center gap-1 text-sm mb-6 flex-wrap">
        {chain.map((crumb, i) => (
          <span key={crumb.id} className="flex items-center gap-1">
            {i > 0 && (
              <ChevronRight
                size={14}
                style={{ color: "var(--color-text-muted)" }}
              />
            )}
            <Link
              href={`/novels/${novelId}/world-settings/${crumb.id}`}
              className="hover:underline font-medium"
              style={{
                color:
                  i === chain.length - 1
                    ? "var(--color-text-primary)"
                    : "var(--color-accent)",
              }}
            >
              {crumb.name}
            </Link>
          </span>
        ))}
      </nav>

      {/* 标题区 */}
      <div className="flex items-start justify-between mb-6">
        <h1 className="page-title">{setting.name}</h1>
        <Link
          href={`/novels/${novelId}/world-settings/${setting.id}/edit`}
          className="inline-flex items-center gap-1.5 text-sm hover:underline"
          style={{ color: "var(--color-accent)" }}
        >
          <Pencil size={14} />
          编辑
        </Link>
      </div>

      {/* 父级信息 */}
      {setting.parent && (
        <p className="text-sm mb-4" style={{ color: "var(--color-text-muted)" }}>
          属于：
          <Link
            href={`/novels/${novelId}/world-settings/${setting.parent.id}`}
            className="font-medium hover:underline ml-1"
            style={{ color: "var(--color-accent)" }}
          >
            {setting.parent.name}
          </Link>
        </p>
      )}

      {/* 描述 */}
      {setting.description ? (
        <div
          className="rounded-lg border p-4 mb-8"
          style={{ borderColor: "var(--color-border)" }}
        >
          <p
            className="text-sm whitespace-pre-wrap leading-relaxed"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {setting.description}
          </p>
        </div>
      ) : (
        <p
          style={{ color: "var(--color-text-muted)" }}
          className="text-sm mb-8"
        >
          暂无描述。
        </p>
      )}

      {/* 子设定 */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">
          子设定（{setting.children.length}）
        </h2>
        <Link
          href={`/novels/${novelId}/world-settings/new?parentId=${setting.id}`}
          className="btn-primary"
        >
          + 添加子设定
        </Link>
      </div>

      {setting.children.length === 0 ? (
        <p style={{ color: "var(--color-text-muted)" }} className="text-sm">
          暂无子设定。
        </p>
      ) : (
        <ul className="space-y-2">
          {setting.children.map((child) => (
            <li key={child.id}>
              <Link
                href={`/novels/${novelId}/world-settings/${child.id}`}
                className="block border rounded-lg p-3 transition-colors"
                style={{ borderColor: "var(--color-border)" }}
              >
                <span className="font-medium text-sm">{child.name}</span>
                {child.description && (
                  <span
                    className="text-xs ml-2 line-clamp-1"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {child.description}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
