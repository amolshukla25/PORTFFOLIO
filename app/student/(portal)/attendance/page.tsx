import { CalendarCheck } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { EmptyState } from "@/components/common/empty-state";
import { AttendanceRing } from "@/components/portal/motion-charts";
import { PageHeader } from "@/components/portal/portal-page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getSession } from "@/lib/auth";
import { formatDay } from "@/lib/dates";
import { Attendance, type AttendanceStatus } from "@/lib/db/models";
import { connectToDatabase } from "@/lib/mongodb";

export const metadata: Metadata = {
  title: "My attendance",
  robots: { index: false, follow: false },
};

const STATUS_BADGE: Record<
  AttendanceStatus,
  { label: string; variant: "success" | "star" | "destructive" | "accent" }
> = {
  present: { label: "Present", variant: "success" },
  late: { label: "Late", variant: "star" },
  absent: { label: "Absent", variant: "destructive" },
  excused: { label: "Excused", variant: "accent" },
};

export default async function StudentAttendancePage() {
  const session = await getSession();
  if (!session) redirect("/student/login");

  await connectToDatabase();

  const records = await Attendance.find({ student: session.userId })
    .sort({ date: -1 })
    .limit(120)
    .lean();

  const counts = { present: 0, late: 0, absent: 0, excused: 0 };
  for (const r of records) {
    if (r.status in counts) counts[r.status as keyof typeof counts] += 1;
  }

  const total = records.length;
  const attended = counts.present + counts.late;
  const rate = total > 0 ? Math.round((attended / total) * 100) : 100;

  return (
    <div className="space-y-6">
      <PageHeader
        title="My attendance"
        description="Official trainer-marked roll call history across your sessions."
      />

      <AttendanceRing
        rate={rate}
        present={counts.present}
        late={counts.late}
        absent={counts.absent}
        excused={counts.excused}
        total={total}
      />

      <Card className="portal-surface border-border/80">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Attendance log</CardTitle>
          <Badge variant="outline">
            {total} session{total === 1 ? "" : "s"} marked
          </Badge>
        </CardHeader>
        <CardContent>
          {records.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title="No attendance marked yet"
              description="Once your trainer marks attendance for a session, your record will appear here."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Trainer remark</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((r) => {
                  const badge = STATUS_BADGE[r.status] ?? STATUS_BADGE.present;
                  return (
                    <TableRow key={String(r._id)}>
                      <TableCell className="font-medium">
                        {formatDay(r.date)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {r.note || "—"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
