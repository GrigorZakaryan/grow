import db from "@/lib/db";
import { sendTaskReminder } from "@/lib/web-push";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const endpoint = body?.endpoint;
  if (typeof endpoint !== "string") {
    return NextResponse.json({ error: "A device subscription is required." }, { status: 400 });
  }

  const subscription = await db.pushSubscription.findUnique({ where: { endpoint } });
  if (!subscription) {
    return NextResponse.json({ error: "This device is not subscribed." }, { status: 404 });
  }

  try {
    await sendTaskReminder(subscription, {
      title: "Grow test notification",
      body: "Web Push is working on this device.",
      url: "/settings",
      tag: `grow-test-${Date.now()}`,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const statusCode =
      typeof error === "object" && error !== null && "statusCode" in error
        ? Number(error.statusCode)
        : undefined;
    if (statusCode === 404 || statusCode === 410) {
      await db.pushSubscription.delete({ where: { id: subscription.id } });
      return NextResponse.json(
        { error: "This browser subscription expired. Turn reminders off and enable them again." },
        { status: 410 },
      );
    }

    console.error("Test push notification failed:", error);
    return NextResponse.json(
      { error: "Push delivery failed. Check the server logs and VAPID keys." },
      { status: 502 },
    );
  }
}
