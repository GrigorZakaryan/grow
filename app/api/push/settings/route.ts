import db from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

const REMINDER_OPTIONS = new Set([0, 5, 10, 15, 30, 60]);

export const runtime = "nodejs";

export async function GET() {
  const settings = await db.pushSettings.findUnique({ where: { id: "default" } });
  const [subscriptions, vapidConfigured] = await Promise.all([
    db.pushSubscription.count(),
    Promise.resolve(
      Boolean(
        process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY &&
          process.env.VAPID_PRIVATE_KEY &&
          process.env.VAPID_SUBJECT,
      ),
    ),
  ]);

  return NextResponse.json({
    timeZone: settings?.timeZone ?? "UTC",
    reminderMinutes: settings?.reminderMinutes ?? 0,
    configured: Boolean(settings),
    subscribed: subscriptions > 0,
    vapidConfigured,
  });
}

export async function PATCH(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const timeZone = body?.timeZone;
  const reminderMinutes = body?.reminderMinutes;

  if (typeof timeZone !== "string") {
    return NextResponse.json({ error: "A time zone is required." }, { status: 400 });
  }
  try {
    Intl.DateTimeFormat("en-US", { timeZone });
  } catch {
    return NextResponse.json({ error: "Invalid time zone." }, { status: 400 });
  }
  if (!REMINDER_OPTIONS.has(reminderMinutes)) {
    return NextResponse.json({ error: "Invalid reminder time." }, { status: 400 });
  }

  const settings = await db.pushSettings.upsert({
    where: { id: "default" },
    create: { id: "default", timeZone, reminderMinutes },
    update: { timeZone, reminderMinutes },
  });

  return NextResponse.json({
    timeZone: settings.timeZone,
    reminderMinutes: settings.reminderMinutes,
  });
}
