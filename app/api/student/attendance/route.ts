import { ok, serverError, unauthorized } from "@/lib/api";
import { requireStudent } from "@/lib/auth";
import { Attendance } from "@/lib/db/models";
import { connectToDatabase } from "@/lib/mongodb";

/**
 * GET /api/student/attendance
 * Returns the signed-in student's attendance records and summary stats.
 */
export async function GET() {
  const session = await requireStudent();
  if (!session) return unauthorized();

  try {
    await connectToDatabase();
    const records = await Attendance.find({ student: session.userId })
      .sort({ date: -1 })
      .limit(90)
      .lean();

    const counts = {
      present: 0,
      late: 0,
      absent: 0,
      excused: 0,
    };

    for (const r of records) {
      if (r.status in counts) {
        counts[r.status as keyof typeof counts] += 1;
      }
    }

    const total = records.length;
    const attended = counts.present + counts.late;
    const rate = total > 0 ? Math.round((attended / total) * 100) : 100;

    return ok({
      summary: { ...counts, total, attended, rate },
      records: records.map((r) => ({
        _id: String(r._id),
        date: r.date,
        status: r.status,
        note: r.note ?? "",
      })),
    });
  } catch (error) {
    return serverError(error);
  }
}
