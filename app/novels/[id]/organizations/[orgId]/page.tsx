import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Pencil, Building2 } from "lucide-react";
import BackButton from "@/components/BackButton";

export const dynamic = "force-dynamic";

export default async function OrganizationDetailPage({ params }: { params: Promise<{ id: string; orgId: string }> }) {
  const { id, orgId } = await params;
  const novelId = parseInt(id);
  const org = await db.organization.findUnique({ where: { id: parseInt(orgId) } });
  if (!org || org.novelId !== novelId) notFound();

  return (
    <div className="max-w-2xl mx-auto p-6">
      <BackButton href={`/novels/${novelId}/organizations`} label="组织" />
      <div className="flex items-start justify-between mt-4 mb-6">
        <div>
          <h1 className="page-title flex items-center gap-2">
            <Building2 size={24} style={{ color: "var(--color-accent)" }} />
            {org.name}
          </h1>
          {org.type && (
            <span className="text-xs mt-1 inline-block px-2 py-0.5 rounded-full" style={{ backgroundColor: "var(--color-accent-light)", color: "var(--color-accent)" }}>
              {org.type}
            </span>
          )}
        </div>
        <Link href={`/novels/${novelId}/organizations/${org.id}/edit`} className="btn-ghost">
          <Pencil size={14} />编辑
        </Link>
      </div>
      {org.description ? (
        <p className="leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>{org.description}</p>
      ) : (
        <p style={{ color: "var(--color-text-muted)" }}>暂无描述。</p>
      )}
    </div>
  );
}
