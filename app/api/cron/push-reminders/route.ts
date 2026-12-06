import db from "@/lib/db";
import { sendTaskReminder } from "@/lib/web-push";
import { fromZonedTime, formatInTimeZone } from "date-fns-tz";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isOccurrenceOnDay(
  task: { recurrence: string; frequency: string | null; day: string | null },
  day: string,
) {
  const anchor = task.day?.slice(0, 10);
  if (task.recurrence === "ONE_TIME") return anchor === day;
  if (task.recurrence !== "REPEATING") return false;

  if (task.frequency === "DAILY") return !anchor || anchor <= day;
  if (!anchor || anchor > day) return false;

  const [year, month, date] = day.split("-").map(Number);
  const [anchorYear, anchorMonth, anchorDate] = anchor.split("-").map(Number);
  if (task.frequency === "WEEKLY") {
    return new Date(Date.UTC(year, month - 1, date)).getUTCDay() ===
      new Date(Date.UTC(anchorYear, anchorMonth - 1, anchorDate)).getUTCDay();
  }
  if (task.frequency === "MONTHLY") return date === anchorDate;
  return false;
}

function previousDay(day: string) {
  const date = new Date(`${day}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

function nextDay(day: string) {
  const date = new Date(`${day}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

export async function POST(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET is not configured." }, { status: 503 });
  }
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const vapidConfigured = Boolean(
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY &&
      process.env.VAPID_PRIVATE_KEY &&
      process.env.VAPID_SUBJECT,
  );
  if (!vapidConfigured) {
    return NextResponse.json({ error: "VAPID keys are not configured." }, { status: 503 });
  }

  const [settings, subscriptions] = await Promise.all([
    db.pushSettings.findUnique({ where: { id: "default" } }),
    db.pushSubscription.findMany(),
  ]);
  const timeZone = settings?.timeZone ?? "UTC";
  const reminderMinutes = settings?.reminderMinutes ?? 0;
  const now = new Date();
  const today = formatInTimeZone(now, timeZone, "yyyy-MM-dd");
  const localNow = formatInTimeZone(now, timeZone, "yyyy-MM-dd HH:mm:ss");
  if (!subscriptions.length) {
    return NextResponse.json({
      sent: 0,
      failed: 0,
      reason: "no_subscriptions",
      subscriptions: 0,
      timeZone,
      localNow,
      reminderMinutes,
    });
  }

  // Tomorrow is needed when a reminder is configured before a task shortly
  // after midnight (for example, 60 minutes before a 00:30 start).
  const candidateDays = [previousDay(today), today, nextDay(today)];
  const tasks = await db.task.findMany({
    where: {
      startTime: { not: null },
      status: { in: ["UPCOMING", "IN_PROGRESS"] },
    },
    include: { domain: true },
  });

  let sent = 0;
  let failed = 0;
  let matchingOccurrences = 0;
  let dueOccurrences = 0;
  let outsideDeliveryWindow = 0;
  let alreadySent = 0;
  let deliveryAttempts = 0;
  const leaseUntil = new Date(now.getTime() + 2 * 60_000);

  for (const task of tasks) {
    if (!task.startTime || !/^\d{2}:\d{2}$/.test(task.startTime)) continue;

    for (const day of candidateDays) {
      if (!isOccurrenceOnDay(task, day)) continue;
      matchingOccurrences++;
      const scheduledFor = fromZonedTime(`${day} ${task.startTime}:00`, timeZone);
      const notificationTime = new Date(
        scheduledFor.getTime() - reminderMinutes * 60_000,
      );
      const delay = now.getTime() - notificationTime.getTime();
      // The scheduler should run every minute; allow a five-minute late window
      // so brief scheduler delays do not lose a reminder.
      if (delay < 0 || delay > 5 * 60_000) {
        outsideDeliveryWindow++;
        continue;
      }
      dueOccurrences++;

      for (const subscription of subscriptions) {
        await db.pushDelivery.createMany({
          data: [{
            taskId: task.id,
            subscriptionId: subscription.id,
            scheduledFor,
          }],
          skipDuplicates: true,
        });

        const delivery = await db.pushDelivery.findUnique({
          where: {
            taskId_subscriptionId_scheduledFor: {
              taskId: task.id,
              subscriptionId: subscription.id,
              scheduledFor,
            },
          },
          select: { id: true, sentAt: true },
        });
        if (!delivery || delivery.sentAt) {
          alreadySent++;
          continue;
        }

        const claim = await db.pushDelivery.updateMany({
          where: {
            id: delivery.id,
            sentAt: null,
            OR: [{ lockedUntil: null }, { lockedUntil: { lt: now } }],
          },
          data: { lockedUntil: leaseUntil, attempts: { increment: 1 } },
        });
        if (!claim.count) continue;

        try {
          deliveryAttempts++;
          await sendTaskReminder(subscription, {
            title: task.label,
            body: `${task.domain.label} · scheduled for ${task.startTime}`,
            url: `/individual/${task.domainId}/${task.id}`,
            tag: `task-${task.id}-${scheduledFor.getTime()}`,
          });
          await db.pushDelivery.update({
            where: { id: delivery.id },
            data: { sentAt: new Date(), lockedUntil: null },
          });
          sent++;
        } catch (error) {
          const statusCode =
            typeof error === "object" && error !== null && "statusCode" in error
              ? Number(error.statusCode)
              : undefined;
          if (statusCode === 404 || statusCode === 410) {
            await db.pushSubscription.delete({ where: { id: subscription.id } });
          } else {
            await db.pushDelivery.update({
              where: { id: delivery.id },
              data: { lockedUntil: null },
            });
            console.error("Push reminder delivery failed:", error);
          }
          failed++;
        }
      }
    }
  }

  return NextResponse.json({
    sent,
    failed,
    subscriptions: subscriptions.length,
    eligibleTasks: tasks.length,
    matchingOccurrences,
    dueOccurrences,
    outsideDeliveryWindow,
    deliveryAttempts,
    alreadySent,
    timeZone,
    localNow,
    reminderMinutes,
  });
}

// Scheduled platform jobs typically invoke a URL with GET. Keep POST available
// for schedulers that send a POST request instead.
export const GET = POST;
