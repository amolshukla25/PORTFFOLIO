import { z } from "zod";

import { fail, notFound, ok, parseBody, serverError, unauthorized } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { FeedPost } from "@/lib/db/models";
import { connectToDatabase } from "@/lib/mongodb";

const createFeedSchema = z.object({
  title: z.string().trim().min(2, "Title is required.").max(160),
  body: z.string().trim().max(2000).optional(),
  kind: z.enum(["announcement", "session", "resource", "reminder"]).default("announcement"),
  link: z.string().trim().max(500).optional(),
  pinned: z.boolean().optional(),
  batchId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid batch id.")
    .nullish(),
});

/**
 * GET /api/admin/feed
 * Lists recent feed announcements across all batches.
 */
export async function GET() {
  const session = await requireAdmin();
  if (!session) return unauthorized();

  try {
    await connectToDatabase();
    const posts = await FeedPost.find()
      .sort({ pinned: -1, createdAt: -1 })
      .limit(50)
      .populate<{ batch: { _id: unknown; name: string } | null }>("batch", "name")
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
        batchId: p.batch ? String(p.batch._id) : null,
        batchName: p.batch?.name ?? "All batches",
        authorName: p.author?.name ?? "Trainer",
        createdAt: new Date(p.createdAt).toISOString(),
      })),
    });
  } catch (error) {
    return serverError(error);
  }
}

/**
 * POST /api/admin/feed
 * Publishes an announcement, session link, resource, or reminder.
 */
export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return unauthorized();

  const parsed = await parseBody(req, createFeedSchema);
  if ("response" in parsed) return parsed.response;

  const { title, body, kind, link, pinned, batchId } = parsed.data;
  if (link && !/^https?:\/\/|^\/|^$/i.test(link)) {
    return fail("Link must start with https://, http://, or /");
  }

  try {
    await connectToDatabase();
    const created = await FeedPost.create({
      title,
      body: body ?? "",
      kind,
      link: link ?? "",
      pinned: Boolean(pinned),
      batch: batchId ?? null,
      author: session.userId,
    });
    return ok({ id: String(created._id) }, 201);
  } catch (error) {
    return serverError(error);
  }
}

/**
 * DELETE /api/admin/feed?id=<postId>
 */
export async function DELETE(req: Request) {
  const session = await requireAdmin();
  if (!session) return unauthorized();

  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!/^[0-9a-fA-F]{24}$/.test(id)) {
    return fail("Invalid post id.");
  }

  try {
    await connectToDatabase();
    const deleted = await FeedPost.findByIdAndDelete(id).lean();
    if (!deleted) return notFound("Feed post");
    return ok({ deleted: true });
  } catch (error) {
    return serverError(error);
  }
}
