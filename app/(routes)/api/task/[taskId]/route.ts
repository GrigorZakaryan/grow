import db from "@/lib/db";
import { formatInTimeZone } from "date-fns-tz";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (
  req: NextRequest,
  { params }: { params: Promise<{ taskId: string }> },
) => {
  const { taskId } = await params;
  const timeZone = req.nextUrl.searchParams.get("timeZone") ?? "UTC";

  try {
    Intl.DateTimeFormat("en-US", { timeZone });
  } catch {
    return new NextResponse("Invalid timezone", { status: 400 });
  }

  const today = formatInTimeZone(new Date(), timeZone, "yyyy-MM-dd");
  const firstDayDate = new Date(`${today}T00:00:00.000Z`);
  firstDayDate.setUTCDate(firstDayDate.getUTCDate() - 6);
  const firstDay = firstDayDate.toISOString().slice(0, 10);

  const task = await db.task.findUnique({
    where: { id: taskId },
    include: {
      domain: { include: { projects: true } },
      project: true,
      activity: {
        where: { day: { gte: firstDay, lte: today } },
        orderBy: [{ day: "asc" }, { startTime: "asc" }],
      },
    },
  });

  if (!task) {
    return new NextResponse("Task was not found!", { status: 404 });
  }

  return NextResponse.json(task, { status: 200 });
};
