import { CalendarCheck, CheckCircle2, Clock, Users } from "lucide-react";
import type { Metadata } from "next";

import {
  AttendanceBoard,
  type RollCallStudent,
} from "@/components/admin/attendance-board";
import { StatCard } from "@/components/common/stat-card";
import { PageHeader } from "@/components/portal/portal-page-header";
import { isValidDateKey, shortDate, todayKey } from "@/lib/dates";
import { Attendance, Batch, User, type AttendanceStatus } from "@/lib/db/models";
import { connectToDatabase } from "@/lib/mongodb";

export const metadata: Metadata = {
  title: "Mark attendance",
  robots: { index: false, follow: false },
};

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function first(v: string | string[] | undefined): string {
  return Array.isArray(v) ? (v[0] ?? "") : (v ?? "");
}

export default async function AdminAttendancePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const rawDate = first(params.date);
  const date = isValidDateKey(rawDate) ? rawDate : todayKey();
  const batchId = first(params.batchId);

  await connectToDatabase();

  const studentFilter: Record<string, unknown> = {
    role: "student",
    active: true,
  };
  if (batchId) studentFilter.batch = batchId;

  const [batches, students] = await Promise.all([
    Batch.find({ active: true }).select("name").sort({ name: 1 }).lean(),
    User.find(studentFilter)
      .select("name email batch")
      .populate<{ batch: { _id: unknown; name: string } | null }>("batch", "name")
      .sort({ name: 1 })
      .lean(),
  ]);

  const marks = await Attendance.find({
    date,
    student: { $in: students.map((s) => s._id) },
  }).lean();

  const markMap = new Map<string, { status: AttendanceStatus; note: string }>(
    marks.map((m) => [
      String(m.student),
      { status: m.status, note: m.note ?? "" },
    ])
  );

  const rows: RollCallStudent[] = students.map((s) => {
    const existing = markMap.get(String(s._id));
    return {
      studentId: String(s._id),
      name: s.name,
      email: s.email,
      batchId: s.batch ? String(s.batch._id) : null,
      batchName: s.batch?.name ?? "Unassigned",
      status: existing?.status ?? null,
      note: existing?.note ?? "",
    };
  });

  const presentCount = rows.filter(
    (r) => r.status === "present" || r.status === "late"
  ).length;
  const markedCount = rows.filter((r) => r.status !== null).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mark attendance"
        description={`Official trainer roll call for ${shortDate(date)}. Attendance counts directly toward weekly & monthly reports.`}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Students in view"
          value={rows.length}
          icon={Users}
          hint={batchId ? "Filtered by batch" : "All active batches"}
        />
        <StatCard
          label="Marked today"
          value={`${markedCount} / ${rows.length}`}
          icon={CalendarCheck}
          tone="accent"
          hint={shortDate(date)}
        />
        <StatCard
          label="Present / Late"
          value={presentCount}
          icon={CheckCircle2}
          tone="success"
          hint={
            markedCount > 0
              ? `${Math.round((presentCount / markedCount) * 100)}% of marked`
              : "Mark roll call below"
          }
        />
      </div>

      <AttendanceBoard
        initialDate={date}
        initialBatchId={batchId}
        initialRows={rows}
        batches={batches.map((b) => ({ _id: String(b._id), name: b.name }))}
      />
    </div>
  );
}
