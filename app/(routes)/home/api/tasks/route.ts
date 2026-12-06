import db from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

export const GET = async (req: NextRequest) => {
  try {
    const { searchParams } = new URL(req.url);

    const timeZone = searchParams.get("timeZone");

    if (!timeZone) {
      return new NextResponse("Missing timeZone", {
        status: 400,
      });
    }

    // Validate timezone
    try {
      Intl.DateTimeFormat("en-US", {
        timeZone,
      });
    } catch {
      return new NextResponse("Invalid timezone", {
        status: 400,
      });
    }

    const now = new Date();

    const today = formatInTimeZone(now, timeZone, "yyyy-MM-dd");

    const startOfToday = fromZonedTime(`${today} 00:00:00`, timeZone);
    const yesterday = new Date(`${today}T00:00:00.000Z`);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    const yesterdayString = yesterday.toISOString().slice(0, 10);

    const checkboxTasks = await db.task.findMany({
      where: {
        countType: "CHECKBOX",
      },
      include: {
        activity: {
          where: {
            day: {
              in: [yesterdayString, today],
            },
          },
        },
      },
    });

    await Promise.all(
      checkboxTasks.map(async (task) => {
        // Keep a streak started today even when there was no activity yesterday.
        // A streak is stale only when there was no activity yesterday or today.
        if (task.activity.length === 0) {
          await db.task.update({
            where: { id: task.id },
            data: { streakDays: 0 },
          });
        }
      }),
    );

    /*
     * Reset repeating tasks that haven't been reset today.
     *
     * A task is considered outdated when:
     *
     *   lastResetAt < startOfToday
     *
     * or it has never been reset.
     */
    await db.task.updateMany({
      where: {
        recurrence: "REPEATING",

        OR: [
          {
            lastResetAt: null,
          },
          {
            lastResetAt: {
              lt: startOfToday,
            },
          },
        ],
      },

      data: {
        qty: null,
        timeMS: null,
        checked: false,
        status: "UPCOMING",
        lastResetAt: now,
      },
    });

    const tasks = await db.task.findMany({
      where: {
        status: {
          in: ["UPCOMING", "IN_PROGRESS", "DONE"],
        },
        OR: [{ day: today }, { day: "" }],
      },
      orderBy: {
        startTime: "asc",
      },

      include: { domain: true, project: true },
    });

    return NextResponse.json(tasks);
  } catch (error) {
    console.error(error);

    return new NextResponse("Internal Server Error", {
      status: 500,
    });
  }
};
