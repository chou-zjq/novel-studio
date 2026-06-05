import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import ResponsiveLayout from "@/components/ResponsiveLayout";

export const dynamic = "force-dynamic";

export default async function NovelLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const novelId = parseInt(id);

  const novel = await db.novel.findUnique({
    where: { id: novelId },
    select: { title: true },
  });

  if (!novel) notFound();

  // 待确认项数量
  const pendingCount = await db.pendingConfirmation.count({
    where: { novelId, status: "PENDING" },
  });

  return (
    <ResponsiveLayout novelId={novelId} novelTitle={novel.title} pendingCount={pendingCount}>
      {children}
    </ResponsiveLayout>
  );
}
