import type { Metadata } from "next";

import { FeedManager, type FeedPostRow } from "@/components/admin/feed-manager";
import { PageHeader } from "@/components/portal/portal-page-header";
import { Batch, FeedPost } from "@/lib/db/models";
import { connectToDatabase } from "@/lib/mongodb";

export const metadata: Metadata = {
  title: "Class feed",
  robots: { index: false, follow: false },
};

export default async function AdminFeedPage() {
  await connectToDatabase();

  const [posts, batches] = await Promise.all([
    FeedPost.find()
      .sort({ pinned: -1, createdAt: -1 })
      .limit(50)
      .populate<{ batch: { _id: unknown; name: string } | null }>("batch", "name")
      .populate<{ author: { name: string } | null }>("author", "name")
      .lean(),
    Batch.find({ active: true }).select("name").sort({ name: 1 }).lean(),
  ]);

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
        description="Publish announcements, session links, and reminders directly to your student batches."
      />
      <FeedManager
        posts={rows}
        batches={batches.map((b) => ({ _id: String(b._id), name: b.name }))}
        canEdit={true}
      />
    </div>
  );
}
