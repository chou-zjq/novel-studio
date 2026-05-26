import Link from "next/link";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function NovelsPage() {
  const novels = await db.novel.findMany({
    orderBy: { updatedAt: "desc" },
  });

  return (
    <main className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="page-title">我的小说</h1>
        <div className="flex items-center gap-2">
          <Link href="/novels/import" className="btn-ghost">
            导入
          </Link>
          <Link href="/novels/new" className="btn-primary">
            + 新建小说
          </Link>
        </div>
      </div>

      {novels.length === 0 ? (
        <p style={{ color: "var(--color-text-muted)" }}>
          还没有小说，点击右上角创建第一本。
        </p>
      ) : (
        <ul className="space-y-3">
          {novels.map((novel) => (
            <li
              key={novel.id}
              className="border rounded p-4 transition-colors"
              style={{ borderColor: "var(--color-border)" }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <Link
                    href={`/novels/${novel.id}`}
                    className="text-lg font-semibold transition-colors"
                    style={{ color: "var(--color-accent)" }}
                  >
                    {novel.title}
                  </Link>
                  {novel.description && (
                    <p
                      className="text-sm mt-1"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      {novel.description}
                    </p>
                  )}
                  <p
                    className="text-xs mt-2"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    更新于{" "}
                    {new Date(novel.updatedAt).toLocaleDateString("zh-CN")}
                  </p>
                </div>
                <Link
                  href={`/novels/${novel.id}/edit`}
                  className="text-sm hover:underline shrink-0 ml-4"
                  style={{ color: "var(--color-accent)" }}
                >
                  编辑
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
