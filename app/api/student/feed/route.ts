import { ok, serverError, unauthorized } from "@/lib/api";
import { requireStudent } from "@/lib/auth";
import { FeedPost } from "@/lib/db/models";
import { connectToDatabase } from "@/lib/mongodb";

/**
 * GET /api/student/feed
 * Returns announcements targeted to the student's batch or all batches.
 */
export async function GET() {
  const session = await requireStudent();
  if (!session) return unauthorized();

  try {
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

    return ok({
      posts: posts.map((p) => ({
        _id: String(p._id),
        title: p.title,
        body: p.body ?? "",
        kind: p.kind,
        link: p.link ?? "",
        pinned: Boolean(p.pinned),
        batchName: p.batch?.name ?? "All batches",
        authorName: p.author?.name ?? "Trainer",
        createdAt: new Date(p.createdAt).toISOString(),
      })),
    });
  } catch (error) {
    return serverError(error);
  }
}
