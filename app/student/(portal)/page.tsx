import {
  BookOpenCheck,
  ClipboardList,
  Flame,
  Star,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { EmptyState } from "@/components/common/empty-state";
import { AttendanceRing, PortalHeroBanner } from "@/components/portal/motion-charts";
import { StarDisplay } from "@/components/common/star-rating";
import { StatCard } from "@/components/common/stat-card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSession } from "@/lib/auth";
import {
  Activity,
  Assignment,
  Attendance,
  Batch,
  FeedPost,
  Submission,
} from "@/lib/db/models";
import { formatDay, shortDate, toDateKey, todayKey } from "@/lib/dates";
import { connectToDatabase } from "@/lib/mongodb";

export const metadata: Metadata = {
  title: "My dashboard",
  robots: { index: false, follow: false },
};

export default async function StudentDashboardPage() {
  const session = await getSession();
  if (!session) redirect("/student/login");

  await connectToDatabase();
  const studentId = session.userId;
  const today = todayKey();

  const [
    todayLog,
    recentLogs,
    activityRows,
    assignments,
    submissions,
    attendanceRows,
    feedPosts,
    batchDoc,
  ] = await Promise.all([
    Activity.findOne({ student: studentId, date: today }).lean(),
    Activity.find({ student: studentId }).sort({ date: -1 }).limit(5).lean(),
    Activity.find({ student: studentId }).select("date rating").lean(),
    session.batchId
      ? Assignment.find({ batch: session.batchId }).sort({ givenAt: -1 }).lean()
      : Promise.resolve([]),
    Submission.find({ student: studentId }).select("assignment").lean(),
    Attendance.find({ student: studentId }).select("status").lean(),
    FeedPost.find(
      session.batchId
        ? { $or: [{ batch: null }, { batch: session.batchId }] }
        : { batch: null }
    )
      .sort({ pinned: -1, createdAt: -1 })
      .limit(3)
      .lean(),
    session.batchId
      ? Batch.findById(session.batchId).select("name").lean()
      : Promise.resolve(null),
  ]);
  const batchName = batchDoc?.name ?? null;

  const attCounts = { present: 0, late: 0, absent: 0, excused: 0 };
  for (const r of attendanceRows) {
    if (r.status in attCounts) attCounts[r.status as keyof typeof attCounts] += 1;
  }
  const attTotal = attendanceRows.length;
  const attRate =
    attTotal > 0
      ? Math.round(((attCounts.present + attCounts.late) / attTotal) * 100)
      : 100;

  const submittedIds = new Set(submissions.map((row) => String(row.assignment)));
  const pending = assignments.filter(
    (assignment) => !submittedIds.has(String(assignment._id))
  );

  const totalLogs = activityRows.length;
  const avgRating =
    activityRows.length > 0
      ? activityRows.reduce((sum, row) => sum + (row.rating ?? 0), 0) /
        activityRows.length
      : null;

  // Consecutive days logged, allowing today to still be outstanding.
  const loggedDays = new Set(activityRows.map((row) => row.date));
  const cursor = new Date();
  if (!loggedDays.has(toDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while (loggedDays.has(toDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return (
    <div className="space-y-6">
      <PortalHeroBanner
        eyebrow={batchName ? `Batch: ${batchName}` : "Student Learning Portal"}
        title={`Hi ${session.name.split(" ")[0]}, keep building momentum`}
        subtitle="Check your official attendance, stay updated on the class feed, log daily sessions, and submit batch assignments."
        imageSrc="/courses/numpy-axes-broadcasting.jpg"
        imageAlt="Student learning journey visual"
      >
        <Link
          href="/student/activity"
          className="inline-flex h-9 items-center rounded-xl bg-cyan-400 px-3.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-300"
        >
          {todayLog ? "Update today's session" : "Log today's session"}
        </Link>
        <Link
          href="/student/attendance"
          className="inline-flex h-9 items-center rounded-xl border border-white/20 bg-white/10 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
        >
          My attendance ({attRate}%)
        </Link>
        <Link
          href="/student/feed"
          className="inline-flex h-9 items-center rounded-xl border border-white/20 bg-white/10 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
        >
          Class feed ({feedPosts.length})
        </Link>
      </PortalHeroBanner>

      <AttendanceRing
        rate={attRate}
        present={attCounts.present}
        late={attCounts.late}
        absent={attCounts.absent}
        excused={attCounts.excused}
        total={attTotal}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Today's check-in"
          value={todayLog ? "Done" : "Pending"}
          icon={BookOpenCheck}
          tone={todayLog ? "success" : "accent"}
          hint={
            todayLog
              ? `Logged ${todayLog.session || todayLog.topic}`
              : "Take a minute to record today's session"
          }
        />
        <StatCard
          label="Current streak"
          value={`${streak} day${streak === 1 ? "" : "s"}`}
          icon={Flame}
          tone="star"
          hint={streak === 0 ? "Log today to start a streak" : "Keep it going"}
        />
        <StatCard
          label="Average feedback"
          value={avgRating ? avgRating.toFixed(1) : "—"}
          icon={Star}
          tone="star"
          hint={`Across ${totalLogs} logged day${totalLogs === 1 ? "" : "s"}`}
        />
        <StatCard
          label="Assignments pending"
          value={pending.length}
          icon={ClipboardList}
          tone={pending.length === 0 ? "success" : "default"}
          hint={
            assignments.length === 0
              ? "Nothing assigned yet"
              : `${submittedIds.size} of ${assignments.length} submitted`
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="portal-surface border-border/80">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Latest class feed updates</CardTitle>
          <Link
            href="/student/feed"
            className="text-xs font-medium text-accent hover:underline"
          >
            Open feed
          </Link>
        </CardHeader>
        <CardContent>
          {feedPosts.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No announcements posted by your trainer yet.
            </p>
          ) : (
            <ul className="divide-y divide-border/60">
              {feedPosts.map((post) => (
                <li key={String(post._id)} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">{post.title}</p>
                    <Badge variant="outline">{post.kind}</Badge>
                  </div>
                  {post.body ? (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {post.body}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/60">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Today&apos;s check-in</CardTitle>
            <Link
              href="/student/activity"
              className="text-xs font-medium text-accent hover:underline"
            >
              {todayLog ? "Edit" : "Log now"}
            </Link>
          </CardHeader>
          <CardContent>
            {todayLog ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {todayLog.topic}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDay(todayLog.date)}
                      {todayLog.session ? ` · ${todayLog.session}` : ""}
                      {todayLog.hours ? ` · ${todayLog.hours}h` : ""}
                    </p>
                  </div>
                  <StarDisplay value={todayLog.rating} />
                </div>
                {todayLog.notes ? (
                  <p className="rounded-md bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
                    {todayLog.notes}
                  </p>
                ) : null}
              </div>
            ) : (
              <EmptyState
                icon={BookOpenCheck}
                title="Nothing logged today"
                description="Tap “Log today's session” to record which session you had, your 1–5 feedback and a remark."
              />
            )}
          </CardContent>
        </Card>

        <Card className="portal-surface border-border/80">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Latest class feed updates</CardTitle>
          <Link
            href="/student/feed"
            className="text-xs font-medium text-accent hover:underline"
          >
            Open feed
          </Link>
        </CardHeader>
        <CardContent>
          {feedPosts.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No announcements posted by your trainer yet.
            </p>
          ) : (
            <ul className="divide-y divide-border/60">
              {feedPosts.map((post) => (
                <li key={String(post._id)} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">{post.title}</p>
                    <Badge variant="outline">{post.kind}</Badge>
                  </div>
                  {post.body ? (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {post.body}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/60">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Assignments</CardTitle>
            <Link
              href="/student/assignments"
              className="text-xs font-medium text-accent hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {pending.length === 0 ? (
              <EmptyState
                icon={ClipboardList}
                title={
                  assignments.length === 0
                    ? "No assignments yet"
                    : "All caught up"
                }
                description={
                  assignments.length === 0
                    ? "Your trainer hasn't given an assignment for your batch yet."
                    : "You have submitted everything given to you so far."
                }
              />
            ) : (
              <ul className="space-y-3">
                {pending.slice(0, 4).map((assignment) => (
                  <li
                    key={String(assignment._id)}
                    className="flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {assignment.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Given {formatDay(assignment.givenAt)}
                        {assignment.dueDate
                          ? ` · due ${formatDay(assignment.dueDate)}`
                          : ""}
                      </p>
                    </div>
                    <Badge variant="star" className="shrink-0">
                      pending
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="portal-surface border-border/80">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Latest class feed updates</CardTitle>
          <Link
            href="/student/feed"
            className="text-xs font-medium text-accent hover:underline"
          >
            Open feed
          </Link>
        </CardHeader>
        <CardContent>
          {feedPosts.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No announcements posted by your trainer yet.
            </p>
          ) : (
            <ul className="divide-y divide-border/60">
              {feedPosts.map((post) => (
                <li key={String(post._id)} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">{post.title}</p>
                    <Badge variant="outline">{post.kind}</Badge>
                  </div>
                  {post.body ? (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {post.body}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/60">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Recent activity</CardTitle>
          <Link
            href="/student/activity"
            className="text-xs font-medium text-accent hover:underline"
          >
            Full history
          </Link>
        </CardHeader>
        <CardContent>
          {recentLogs.length === 0 ? (
            <EmptyState
              icon={BookOpenCheck}
              title="No activity logged yet"
              description="Your daily logs and scores will show up here."
            />
          ) : (
            <ul className="divide-y divide-border/60">
              {recentLogs.map((log) => (
                <li
                  key={String(log._id)}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{log.topic}</p>
                    <p className="text-xs text-muted-foreground">
                      {shortDate(log.date)}
                      {log.session ? ` · ${log.session}` : ""}
                      {log.hours ? ` · ${log.hours}h` : ""}
                    </p>
                    {log.notes ? (
                      <p className="line-clamp-1 max-w-xl text-xs text-muted-foreground">
                        {log.notes}
                      </p>
                    ) : null}
                  </div>
                  <StarDisplay value={log.rating} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
