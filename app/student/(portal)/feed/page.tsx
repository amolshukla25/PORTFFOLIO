import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { FeedManager, type FeedPostRow } from "@/components/admin/feed-manager";
import { PageHeader } from "@/components/portal/portal-page-header";
import { getSession } from "@/lib/auth";
import { FeedPost } from "@/lib/db/models";
import { connectToDatabase } from "@/lib/mongodb";

export const metadata: Metadata = {
  title: "Class feed",
  robots: { index: false, follow: false },
};

export default async function StudentFeedPage() {
  const session = await getSession();
  if (!session) redirect("/student/login");

  await connectToDatabase();

  const filter = session.batchId
    ? { $or: [{ batch: null }, { batch: session.batchId }] }
    : { batch: null };

  const posts = await FeedPost.find(filter)
    .sort({ pinned: -1, createdAt: -1 })
    .limit(40)
    .populate<{ batch: { name: string } | null }>("batch", "name")
    .populate<{ author: { name: string } | null }>("author", "name")
    .lean();

  const rows: FeedPostRow[] = posts.map((p) => ({
    _id: String(p._id),
    title: p.title,
    body: p.body ?? "",
    kind: p.kind,
    link: p.link ?? "",
    pinned: Boolean(p.pinned),
    batchName: p.batch?.name ?? "All batches",
    authorName: p.author?.name ?? "Trainer",
    createdAt: new Date(p.createdAt).toISOString(),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Class feed"
        description="Announcements, session links, and study resources shared by your trainer."
      />
      <FeedManager posts={rows} batches={[]} canEdit={false} />
    </div>
  );
}
