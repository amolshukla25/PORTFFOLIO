import { z } from "zod";

import { fail, ok, parseBody, serverError, unauthorized } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { isValidDateKey, todayKey } from "@/lib/dates";
import { Attendance, User, type AttendanceStatus } from "@/lib/db/models";
import { connectToDatabase } from "@/lib/mongodb";

const markSchema = z.object({
  date: z.string().refine(isValidDateKey, "Invalid date. Use YYYY-MM-DD."),
  batchId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid batch id.")
    .nullish(),
  records: z
    .array(
      z.object({
        studentId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid student id."),
        status: z.enum(["present", "absent", "late", "excused"]),
        note: z.string().trim().max(300).optional(),
      })
    )
    .min(1, "Select at least one student."),
});

/**
 * GET /api/admin/attendance?date=YYYY-MM-DD&batchId=<id>
 * Returns active students (optionally filtered by batch) alongside any saved
 * attendance marks for that day.
 */
export async function GET(req: Request) {
  const session = await requireAdmin();
  if (!session) return unauthorized();

  try {
    await connectToDatabase();
    const url = new URL(req.url);
    const requested = url.searchParams.get("date");
    const date = requested && isValidDateKey(requested) ? requested : todayKey();
    const batchId = url.searchParams.get("batchId") || "";

    const studentFilter: Record<string, unknown> = {
      role: "student",
      active: true,
    };
    if (batchId) studentFilter.batch = batchId;

    const students = await User.find(studentFilter)
      .select("name email batch")
      .populate<{ batch: { _id: unknown; name: string } | null }>("batch", "name")
      .sort({ name: 1 })
      .lean();

    const marks = await Attendance.find({
      date,
      student: { $in: students.map((s) => s._id) },
    }).lean();

    const markByStudent = new Map<
      string,
      { status: AttendanceStatus; note: string }
    >(
      marks.map((m) => [
        String(m.student),
        { status: m.status, note: m.note ?? "" },
      ])
    );

    return ok({
      date,
      rows: students.map((s) => {
        const existing = markByStudent.get(String(s._id));
        return {
          studentId: String(s._id),
          name: s.name,
          email: s.email,
          batchId: s.batch ? String(s.batch._id) : null,
          batchName: s.batch?.name ?? "Unassigned",
          status: existing?.status ?? null,
          note: existing?.note ?? "",
        };
      }),
    });
  } catch (error) {
    return serverError(error);
  }
}

/**
 * POST /api/admin/attendance
 * Bulk upserts attendance records for a given date.
 */
export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return unauthorized();

  const parsed = await parseBody(req, markSchema);
  if ("response" in parsed) return parsed.response;

  const { date, batchId, records } = parsed.data;

  try {
    await connectToDatabase();

    const students = await User.find({
      _id: { $in: records.map((r) => r.studentId) },
      role: "student",
    })
      .select("_id batch")
      .lean();

    const batchByStudent = new Map(
      students.map((s) => [String(s._id), s.batch ?? null])
    );

    const ops = records
      .filter((r) => batchByStudent.has(r.studentId))
      .map((r) => ({
        updateOne: {
          filter: { student: r.studentId, date },
          update: {
            $set: {
              student: r.studentId,
              batch: batchId ?? batchByStudent.get(r.studentId) ?? null,
              date,
              status: r.status,
              note: r.note ?? "",
              markedBy: session.userId,
            },
          },
          upsert: true,
        },
      }));

    if (ops.length === 0) {
      return fail("No matching active students found.");
    }

    await Attendance.bulkWrite(ops);
    return ok({ saved: ops.length, date });
  } catch (error) {
    return serverError(error);
  }
}
