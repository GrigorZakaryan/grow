import db from "@/lib/db";
import { TaskCountType } from "@/lib/generated/prisma/enums";
import { NextRequest, NextResponse } from "next/server";

const countTypes = ["TIME", "QTY", "CHECKBOX"] as const;

const isDateOnly = (value: unknown): value is string => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
};

export const DELETE = async (
  _: any,
  { params }: { params: Promise<{ activityId: string }> },
) => {
  const { activityId } = await params;

  if (!activityId) {
    return new NextResponse("Activity Id is missing!");
  }

  try {
    await db.activity.delete({ where: { id: activityId } });
    return new NextResponse("Activity Deleted!", { status: 200 });
  } catch (err) {
    console.error("[ACTIVTY DELETE]: ", err);
    return new NextResponse("Something went wrong!", { status: 500 });
  }
};

export const PATCH = async (
  req: NextRequest,
  { params }: { params: Promise<{ activityId: string }> },
) => {
  const { activityId } = await params;
  let body: any;

  try {
    body = await req.json();
  } catch {
    return new NextResponse("Invalid JSON body", { status: 400 });
  }

  if (!activityId) {
    return new NextResponse("Activity Id is missing!", { status: 400 });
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
    return new NextResponse("duration must be a non-negative integer", {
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
    const existingActivity = await db.activity.findUnique({
      where: { id: activityId },
    });
    if (!existingActivity) {
      return new NextResponse("Activity doesn't exist", { status: 404 });
    }

    const domain = await db.domain.findUnique({ where: { id: domainId } });
    if (!domain) {
      return new NextResponse("Domain doesn't exist", { status: 404 });
    }

    const projectId =
      typeof body.projectId === "string" ? body.projectId : null;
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

    const activity = await db.activity.update({
      where: { id: activityId },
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

    return NextResponse.json(activity);
  } catch (error) {
    console.error("[ACTIVITY UPDATE]:", error);
    return new NextResponse("Something went wrong!", { status: 500 });
  }
};
