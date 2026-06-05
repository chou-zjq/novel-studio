import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Plus, Building2, Pencil } from "lucide-react";
import EmptyState from "@/components/EmptyState";

export const dynamic = "force-dynamic";

export default async function OrganizationsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const novelId = parseInt(id);
  const novel = await db.novel.findUnique({
    where: { id: novelId },
    include: { organizations: { orderBy: { createdAt: "desc" } } },
  });
  if (!novel) notFound();

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">组织</h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-text-muted)" }}>
            {novel.organizations.length} 个组织
          </p>
        </div>
        <Link href={`/novels/${novelId}/organizations/new`} className="btn-primary">
          <Plus size={15} />添加组织
        </Link>
      </div>
      {novel.organizations.length === 0 ? (
        <EmptyState message="暂无组织，开始添加势力、公会、家族等。" />
      ) : (
        <ul className="space-y-2">
          {novel.organizations.map((org) => (
            <li key={org.id}>
              <Link
                href={`/novels/${novelId}/organizations/${org.id}`}
                className="flex items-center gap-3 p-4 border rounded-lg transition-colors hover:border-[var(--color-accent)]"
                style={{ borderColor: "var(--color-border)" }}
              >
                <Building2 size={18} style={{ color: "var(--color-accent)" }} />
                <div className="flex-1 min-w-0">
                  <span className="font-medium">{org.name}</span>
                  {org.type && (
                    <span className="text-xs ml-2 px-1.5 py-0.5 rounded-full" style={{ backgroundColor: "var(--color-accent-light)", color: "var(--color-accent)" }}>
                      {org.type}
                    </span>
                  )}
                  {org.description && (
                    <p className="text-sm mt-0.5 truncate" style={{ color: "var(--color-text-muted)" }}>{org.description}</p>
                  )}
                </div>
                <Pencil size={14} style={{ color: "var(--color-text-muted)" }} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
