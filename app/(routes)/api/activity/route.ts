import db from "@/lib/db";
import { TaskCountType } from "@/lib/generated/prisma/enums";
import { formatInTimeZone } from "date-fns-tz";
import { NextRequest, NextResponse } from "next/server";

const countTypes = ["TIME", "QTY", "CHECKBOX"] as const;

const isDateOnly = (value: unknown): value is string => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

export const POST = async (req: NextRequest) => {
  let body: any;

  try {
    body = await req.json();
  } catch {
    return new NextResponse("Invalid JSON body", { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return new NextResponse("Invalid activity payload", { status: 400 });
  }

  const label = typeof body.label === "string" ? body.label.trim() : "";
  const domainId = typeof body.domainId === "string" ? body.domainId : "";

  if (!label || !domainId) {
    return new NextResponse("Label and domainId are required", { status: 400 });
  }

  if (!countTypes.includes(body.countType)) {
    return new NextResponse("Invalid countType", { status: 400 });
  }

  if (body.day != null && !isDateOnly(body.day)) {
    return new NextResponse("day must use YYYY-MM-DD format", { status: 400 });
  }

  const countType = body.countType as TaskCountType;
  const duration = body.duration;
  const qty = body.qty;

  if (
    countType === "TIME" &&
    (typeof duration !== "number" ||
      !Number.isInteger(duration) ||
      duration < 0)
  ) {
    return new NextResponse("duration must be a non-negative number", {
      status: 400,
    });
  }

  if (
    countType === "QTY" &&
    (typeof qty !== "number" || !Number.isInteger(qty) || qty < 0)
  ) {
    return new NextResponse("qty must be a non-negative integer", {
      status: 400,
    });
  }

  try {
    const domain = await db.domain.findUnique({ where: { id: domainId } });
    if (!domain) {
      return new NextResponse("Domain doesn't exist", { status: 404 });
    }

    const projectId = typeof body.projectId === "string" ? body.projectId : null;
    if (projectId) {
      const project = await db.project.findUnique({ where: { id: projectId } });
      if (!project || project.domainId !== domainId) {
        return new NextResponse("Project doesn't belong to the domain", {
          status: 400,
        });
      }
    }

    const taskId = typeof body.taskId === "string" ? body.taskId : null;
    if (taskId) {
      const task = await db.task.findUnique({ where: { id: taskId } });
      if (!task || task.domainId !== domainId) {
        return new NextResponse("Task doesn't belong to the domain", {
          status: 400,
        });
      }
    }

    const activity = await db.activity.create({
      data: {
        label,
        description:
          typeof body.description === "string"
            ? body.description.trim() || null
            : null,
        countType,
        day: body.day ?? null,
        startTime:
          typeof body.startTime === "string" ? body.startTime || null : null,
        endTime: typeof body.endTime === "string" ? body.endTime || null : null,
        duration: countType === "TIME" ? duration : null,
        qty: countType === "QTY" ? qty : null,
        checked:
          countType === "CHECKBOX"
            ? typeof body.checked === "boolean"
              ? body.checked
              : true
            : null,
        taskId,
        projectId,
        domainId,
      },
    });

    return NextResponse.json(activity, { status: 201 });
  } catch (error) {
    console.error("[ACTIVITY CREATE]:", error);
    return new NextResponse("Something went wrong", { status: 500 });
  }
};

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const taskId = searchParams.get("taskId");
  const domainId = searchParams.get("domainId");
  const days = Number(searchParams.get("days") ?? 7);
  const timeZone = searchParams.get("timeZone") ?? "UTC";

  if (!taskId && !domainId) {
    return new NextResponse("taskId or domainId is required", { status: 400 });
  }

  if (!Number.isInteger(days) || days < 1 || days > 3660) {
    return new NextResponse("days must be an integer between 1 and 3660", {
      status: 400,
    });
  }

  try {
    Intl.DateTimeFormat("en-US", { timeZone });
  } catch {
    return new NextResponse("Invalid timezone", { status: 400 });
  }

  try {
    const today = formatInTimeZone(new Date(), timeZone, "yyyy-MM-dd");
    const startDay = new Date(`${today}T00:00:00.000Z`);
    startDay.setUTCDate(startDay.getUTCDate() - (days - 1));
    const firstDay = startDay.toISOString().slice(0, 10);

    const activities = await db.activity.findMany({
      where: {
        ...(taskId ? { taskId } : {}),
        ...(domainId ? { domainId } : {}),
        day: {
          gte: firstDay,
          lte: today,
        },
      },
      orderBy: [{ day: "asc" }, { startTime: "asc" }],
    });

    return NextResponse.json(activities);
  } catch (error) {
    console.error("[ACTIVITY LIST]:", error);
    return new NextResponse("Failed to load activities", { status: 500 });
  }
}
