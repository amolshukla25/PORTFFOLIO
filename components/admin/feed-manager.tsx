"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ExternalLink,
  Loader2,
  Megaphone,
  Pin,
  Send,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";

import { EmptyState } from "@/components/common/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import type { FeedKind } from "@/lib/db/models";
import { formatDateTime } from "@/lib/dates";

export interface FeedPostRow {
  _id: string;
  title: string;
  body: string;
  kind: FeedKind;
  link: string;
  pinned: boolean;
  batchName: string;
  authorName: string;
  createdAt: string;
}

interface FeedManagerProps {
  posts: FeedPostRow[];
  batches: { _id: string; name: string }[];
  canEdit: boolean;
}

const KIND_BADGE: Record<
  FeedKind,
  { label: string; variant: "accent" | "success" | "star" | "outline" }
> = {
  announcement: { label: "Announcement", variant: "accent" },
  session: { label: "Live / Recap", variant: "success" },
  resource: { label: "Resource", variant: "outline" },
  reminder: { label: "Reminder", variant: "star" },
};

export function FeedManager({ posts, batches, canEdit }: FeedManagerProps) {
  const router = useRouter();
  const { toast } = useToast();
  const reduceMotion = useReducedMotion();

  const [title, setTitle] = React.useState("");
  const [body, setBody] = React.useState("");
  const [kind, setKind] = React.useState<FeedKind>("announcement");
  const [batchId, setBatchId] = React.useState("");
  const [link, setLink] = React.useState("");
  const [pinned, setPinned] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  async function publishPost(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/feed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          body,
          kind,
          link,
          pinned,
          batchId: batchId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not post update.");
      setTitle("");
      setBody("");
      setLink("");
      setPinned(false);
      toast({ title: "Posted to class feed" });
      router.refresh();
    } catch (err) {
      toast({
        title: "Post failed",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  async function deletePost(id: string) {
    try {
      const res = await fetch(`/api/admin/feed?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Could not delete post.");
      toast({ title: "Post removed" });
      router.refresh();
    } catch (err) {
      toast({
        title: "Delete failed",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    }
  }

  return (
    <div className="space-y-6">
      {canEdit ? (
        <Card className="portal-surface border-border/80">
          <CardHeader>
            <CardTitle className="text-base">Post to class feed</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={publishPost} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="feed-title">Headline</Label>
                  <Input
                    id="feed-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Today's NumPy Broadcasting Notes & Recording"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="feed-kind">Type</Label>
                  <Select
                    id="feed-kind"
                    value={kind}
                    onChange={(e) => setKind(e.target.value as FeedKind)}
                  >
                    <option value="announcement">Announcement</option>
                    <option value="session">Session Link / Recap</option>
                    <option value="resource">Study Resource</option>
                    <option value="reminder">Reminder</option>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="feed-body">Message</Label>
                <Textarea
                  id="feed-body"
                  rows={3}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Share class notes, homework hints, or meeting details..."
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="feed-batch">Audience</Label>
                  <Select
                    id="feed-batch"
                    value={batchId}
                    onChange={(e) => setBatchId(e.target.value)}
                  >
                    <option value="">All batches</option>
                    {batches.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="feed-link">Optional link (course / Zoom / doc)</Label>
                  <Input
                    id="feed-link"
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder="/courses/data-science/numpy-what-why-purpose or https://..."
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pinned}
                    onChange={(e) => setPinned(e.target.checked)}
                    className="h-4 w-4 rounded border-border accent-accent"
                  />
                  Pin to top of feed
                </label>

                <Button type="submit" size="sm" disabled={busy}>
                  {busy ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="mr-2 h-4 w-4" />
                  )}
                  Publish update
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <div className="space-y-3">
        {posts.length === 0 ? (
          <Card className="portal-surface border-border/80">
            <CardContent className="p-8">
              <EmptyState
                icon={Megaphone}
                title="No class updates yet"
                description={
                  canEdit
                    ? "Post announcements, study links, or reminders for your batches above."
                    : "Your trainer's announcements, session links, and reminders will show up here."
                }
              />
            </CardContent>
          </Card>
        ) : (
          posts.map((post, idx) => {
            const badge = KIND_BADGE[post.kind] ?? KIND_BADGE.announcement;
            return (
              <motion.article
                key={post._id}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(idx * 0.04, 0.25) }}
                className="portal-surface rounded-2xl border border-border/80 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {post.pinned ? (
                        <Badge variant="star" className="gap-1">
                          <Pin className="h-3 w-3" />
                          Pinned
                        </Badge>
                      ) : null}
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                      <Badge variant="outline">{post.batchName}</Badge>
                    </div>
                    <h3 className="font-heading text-lg font-semibold text-foreground">
                      {post.title}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      By {post.authorName} · {formatDateTime(post.createdAt)}
                    </p>
                  </div>

                  {canEdit ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => deletePost(post._id)}
                      aria-label="Delete feed post"
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  ) : null}
                </div>

                {post.body ? (
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                    {post.body}
                  </p>
                ) : null}

                {post.link ? (
                  <a
                    href={post.link}
                    target={post.link.startsWith("http") ? "_blank" : undefined}
                    rel={post.link.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                  >
                    Open resource
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : null}
              </motion.article>
            );
          })
        )}
      </div>
    </div>
  );
}
