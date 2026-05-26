"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";

interface Relation {
  id: number;
  otherName: string;
  otherId: number;
  relationType: string;
  description: string | null;
}

export default function RelationList({
  relations,
  novelId,
  characterId,
}: {
  relations: Relation[];
  novelId: number;
  characterId: number;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState<number | null>(null);

  async function handleDelete(relationId: number) {
    if (!confirm("确定删除该关系？")) return;
    setDeleting(relationId);
    await fetch(`/api/character-relations/${relationId}`, {
      method: "DELETE",
    });
    router.refresh();
  }

  if (relations.length === 0) return null;

  return (
    <ul className="space-y-2">
      {relations.map((rel) => (
        <li
          key={rel.id}
          className="border rounded-lg p-3 flex items-center justify-between"
          style={{ borderColor: "var(--color-border)" }}
        >
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span
              className="font-medium px-2 py-0.5 rounded text-xs shrink-0"
              style={{
                backgroundColor: "var(--color-accent-light)",
                color: "var(--color-accent)",
              }}
            >
              {rel.relationType}
            </span>
            <Link
              href={`/novels/${novelId}/characters/${rel.otherId}`}
              className="font-semibold hover:underline truncate"
              style={{ color: "var(--color-text-primary)" }}
            >
              {rel.otherName}
            </Link>
            {rel.description && (
              <span
                style={{ color: "var(--color-text-muted)" }}
                className="line-clamp-1 hidden sm:inline"
              >
                — {rel.description}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0 ml-3">
            <Link
              href={`/novels/${novelId}/characters/${characterId}/relations/${rel.id}/edit`}
              className="inline-flex items-center gap-1 text-xs hover:underline"
              style={{ color: "var(--color-accent)" }}
            >
              <Pencil size={11} />
              编辑
            </Link>
            <button
              onClick={() => handleDelete(rel.id)}
              disabled={deleting === rel.id}
              className="text-xs hover:underline disabled:opacity-50"
              style={{ color: "var(--color-danger)" }}
            >
              {deleting === rel.id ? "..." : "删除"}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
