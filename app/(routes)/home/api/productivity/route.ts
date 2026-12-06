import db from "@/lib/db";
import { formatInTimeZone } from "date-fns-tz";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (req: NextRequest) => {
  const timeZone = req.nextUrl.searchParams.get("timeZone") ?? "UTC";

  try {
    Intl.DateTimeFormat("en-US", { timeZone });
  } catch {
    return new NextResponse("Invalid timezone", { status: 400 });
  }

  try {
    const today = formatInTimeZone(new Date(), timeZone, "yyyy-MM-dd");
    const todayDate = new Date(`${today}T00:00:00.000Z`);
    const firstDayDate = new Date(todayDate);
    firstDayDate.setUTCDate(firstDayDate.getUTCDate() - 6);
    const firstDay = new Date(todayDate);
    firstDay.setUTCDate(firstDay.getUTCDate() - 13);
    const firstDayString = firstDay.toISOString().slice(0, 10);

    const activities = await db.activity.findMany({
      where: {
        day: {
          gte: firstDayString,
          lte: today,
        },
      },
      select: { day: true },
    });

    const counts = new Map<string, number>();
    for (const activity of activities) {
      if (activity.day) {
        counts.set(activity.day, (counts.get(activity.day) ?? 0) + 1);
      }
    }

    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(firstDayDate);
      date.setUTCDate(date.getUTCDate() + index);
      const day = date.toISOString().slice(0, 10);

      return { date: day, activities: counts.get(day) ?? 0 };
    });

    const previousTotal = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(firstDay);
      date.setUTCDate(date.getUTCDate() + index);
      return counts.get(date.toISOString().slice(0, 10)) ?? 0;
    }).reduce((total, count) => total + count, 0);

    return NextResponse.json({ days, previousTotal });
  } catch (error) {
    console.error("[HOME PRODUCTIVITY GET]", error);
    return new NextResponse("Failed to load productivity", { status: 500 });
  }
};
