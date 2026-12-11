"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CalendarCheck, CheckCheck, Loader2, Save, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";

import { EmptyState } from "@/components/common/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import type { AttendanceStatus } from "@/lib/db/models";
import { shortDate } from "@/lib/dates";
import { cn } from "@/lib/utils";

export interface RollCallStudent {
  studentId: string;
  name: string;
  email: string;
  batchId: string | null;
  batchName: string;
  status: AttendanceStatus | null;
  note: string;
}

export interface AttendanceBatchOption {
  _id: string;
  name: string;
}

interface AttendanceBoardProps {
  initialDate: string;
  initialBatchId: string;
  initialRows: RollCallStudent[];
  batches: AttendanceBatchOption[];
}

const STATUS_OPTIONS: {
  value: AttendanceStatus;
  label: string;
  activeClass: string;
}[] = [
  {
    value: "present",
    label: "Present",
    activeClass: "border-emerald-500 bg-emerald-500 text-white shadow-xs",
  },
  {
    value: "late",
    label: "Late",
    activeClass: "border-amber-500 bg-amber-500 text-white shadow-xs",
  },
  {
    value: "absent",
    label: "Absent",
    activeClass: "border-rose-500 bg-rose-500 text-white shadow-xs",
  },
  {
    value: "excused",
    label: "Excused",
    activeClass: "border-indigo-500 bg-indigo-500 text-white shadow-xs",
  },
];

export function AttendanceBoard({
  initialDate,
  initialBatchId,
  initialRows,
  batches,
}: AttendanceBoardProps) {
  const router = useRouter();
  const { toast } = useToast();
  const reduceMotion = useReducedMotion();

  const [date, setDate] = React.useState(initialDate);
  const [batchId, setBatchId] = React.useState(initialBatchId);
  const [rows, setRows] = React.useState<RollCallStudent[]>(initialRows);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    setRows(initialRows);
    setDate(initialDate);
    setBatchId(initialBatchId);
  }, [initialRows, initialDate, initialBatchId]);

  function reloadFilters(nextDate: string, nextBatch: string) {
    const params = new URLSearchParams();
    if (nextDate) params.set("date", nextDate);
    if (nextBatch) params.set("batchId", nextBatch);
    router.push(`/admin/attendance?${params.toString()}`);
  }

  function setStatus(studentId: string, status: AttendanceStatus) {
    setRows((prev) =>
      prev.map((row) =>
        row.studentId === studentId ? { ...row, status } : row
      )
    );
  }

  function setNote(studentId: string, note: string) {
    setRows((prev) =>
      prev.map((row) =>
        row.studentId === studentId ? { ...row, note } : row
      )
    );
  }

  function markAllPresent() {
    setRows((prev) =>
      prev.map((row) => ({
        ...row,
        status: row.status ?? "present",
      }))
    );
    toast({
      title: "Marked unmarked students Present",
      description: "Review any exceptions below, then click Save roll call.",
    });
  }

  function forceAllPresent() {
    setRows((prev) => prev.map((row) => ({ ...row, status: "present" })));
  }

  async function saveAttendance() {
    const marked = rows.filter((r) => r.status !== null);
    if (marked.length === 0) {
      toast({
        title: "Nothing marked yet",
        description: "Pick Present, Late, Absent, or Excused for at least one student.",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          batchId: batchId || null,
          records: marked.map((r) => ({
            studentId: r.studentId,
            status: r.status!,
            note: r.note,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save attendance.");
      toast({
        title: "Attendance saved",
        description: `Saved ${data.saved} student record${data.saved === 1 ? "" : "s"} for ${shortDate(date)}.`,
      });
      router.refresh();
    } catch (err) {
      toast({
        title: "Save failed",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  const counts = rows.reduce(
    (acc, r) => {
      if (r.status) acc[r.status] += 1;
      else acc.unmarked += 1;
      return acc;
    },
    { present: 0, late: 0, absent: 0, excused: 0, unmarked: 0 }
  );

  return (
    <div className="space-y-6">
      {/* Filter & Quick Actions Bar */}
      <Card className="portal-surface border-border/80">
        <CardContent className="flex flex-wrap items-end justify-between gap-4 p-5">
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="att-date" className="text-xs">
                Session date
              </Label>
              <Input
                id="att-date"
                type="date"
                value={date}
                onChange={(e) => {
                  const next = e.target.value;
                  setDate(next);
                  reloadFilters(next, batchId);
                }}
                className="h-9 w-44"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="att-batch" className="text-xs">
                Batch
              </Label>
              <Select
                id="att-batch"
                value={batchId}
                onChange={(e) => {
                  const next = e.target.value;
                  setBatchId(next);
                  reloadFilters(date, next);
                }}
                className="h-9 w-52"
              >
                <option value="">All active batches</option>
                {batches.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={counts.unmarked > 0 ? markAllPresent : forceAllPresent}
              disabled={rows.length === 0 || saving}
            >
              <CheckCheck className="mr-2 h-4 w-4 text-emerald-600" />
              Mark all present
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={saveAttendance}
              disabled={rows.length === 0 || saving}
            >
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Save roll call
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Strip */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <Badge variant="success">Present: {counts.present}</Badge>
        <Badge variant="star">Late: {counts.late}</Badge>
        <Badge variant="destructive">Absent: {counts.absent}</Badge>
        <Badge variant="accent">Excused: {counts.excused}</Badge>
        <Badge variant="outline">Unmarked: {counts.unmarked}</Badge>
      </div>

      {/* Roll-call Rows */}
      <Card className="portal-surface border-border/80">
        <CardHeader className="flex-row items-center justify-between space-y-0 border-b border-border/60 pb-4">
          <div className="flex items-center gap-2">
            <CalendarCheck className="h-4 w-4 text-accent" />
            <CardTitle className="text-base">
              Roll call · {shortDate(date)}
            </CardTitle>
          </div>
          <span className="text-xs text-muted-foreground">
            {rows.length} student{rows.length === 1 ? "" : "s"}
          </span>
        </CardHeader>

        <CardContent className="p-0">
          {rows.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Users}
                title="No active students found"
                description="Enroll students into a batch first, then return here to mark daily attendance."
              />
            </div>
          ) : (
            <div className="divide-y divide-border/60">
              {rows.map((row, index) => (
                <motion.div
                  key={row.studentId}
                  initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(index * 0.02, 0.3) }}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 sm:w-64">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {row.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {row.email} · {row.batchName}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {STATUS_OPTIONS.map((opt) => {
                      const active = row.status === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setStatus(row.studentId, opt.value)}
                          aria-pressed={active}
                          className={cn(
                            "rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all",
                            active
                              ? opt.activeClass
                              : "border-border bg-background text-muted-foreground hover:border-accent/40 hover:text-foreground"
                          )}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  <Input
                    value={row.note}
                    onChange={(e) => setNote(row.studentId, e.target.value)}
                    placeholder="Optional remark (e.g. joined 10m late)"
                    className="h-8 text-xs sm:w-56"
                  />
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
