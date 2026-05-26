import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Pencil } from "lucide-react";
import BackButton from "@/components/BackButton";

export const dynamic = "force-dynamic";

export default async function TimelineEventDetailPage({
  params,
}: {
  params: Promise<{ id: string; eventId: string }>;
}) {
  const { id, eventId } = await params;
  const novelId = parseInt(id);

  const event = await db.timelineEvent.findUnique({
    where: { id: parseInt(eventId) },
    include: { timeline: { select: { id: true, name: true } } },
  });

  if (!event || event.novelId !== novelId) notFound();

  return (
    <div className="max-w-3xl mx-auto p-6">
      <BackButton
        href={`/novels/${novelId}/timeline-events${event.timeline ? `?timelineId=${event.timeline.id}` : ""}`}
        label="时间线"
      />

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="page-title">{event.title}</h1>
          <div className="flex items-center gap-2 mt-2">
            <span
              className="inline-block text-sm px-3 py-1 rounded-full border"
              style={{
                borderColor: "var(--color-border)",
                color: "var(--color-text-secondary)",
              }}
            >
              {event.timeline?.name ?? "未知年号"}
            </span>
            <span
              className="inline-block text-sm px-3 py-1 rounded-full"
              style={{
                backgroundColor: "var(--color-accent-light)",
                color: "var(--color-accent)",
              }}
            >
              {event.year}年
            </span>
            {event.month != null && (
              <span
                className="inline-block text-sm px-3 py-1 rounded-full"
                style={{
                  backgroundColor: "var(--color-accent-light)",
                  color: "var(--color-accent)",
                }}
              >
                {event.month}月
              </span>
            )}
          </div>
        </div>
        <Link
          href={`/novels/${novelId}/timeline-events/${event.id}/edit`}
          className="inline-flex items-center gap-1.5 text-sm hover:underline shrink-0"
          style={{ color: "var(--color-accent)" }}
        >
          <Pencil size={14} />
          编辑
        </Link>
      </div>

      {event.description ? (
        <div
          className="rounded-lg border p-5"
          style={{ borderColor: "var(--color-border)" }}
        >
          {event.description.split("\n").map((line, i) => (
            <p
              key={i}
              className="leading-relaxed"
              style={{
                color: "var(--color-text-secondary)",
                marginTop: i > 0 ? "0.75rem" : 0,
              }}
            >
              {line || " "}
            </p>
          ))}
        </div>
      ) : (
        <p style={{ color: "var(--color-text-muted)" }} className="text-sm">
          暂无描述。
        </p>
      )}
    </div>
  );
}
