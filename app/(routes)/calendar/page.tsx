import { Header } from "./components/header";
import { DaysRow } from "./components/days-row";
import { TimesCol } from "./components/times-col";
import db from "@/lib/db";

export default async function CalendarPage() {
  // The calendar displays a 181-day window centered on the current day.
  // Keep a two-day margin for client/server timezone differences.
  const firstVisibleDay = new Date();
  firstVisibleDay.setUTCDate(firstVisibleDay.getUTCDate() - 92);
  const lastVisibleDay = new Date();
  lastVisibleDay.setUTCDate(lastVisibleDay.getUTCDate() + 92);
  const firstDay = firstVisibleDay.toISOString().slice(0, 10);
  const lastDay = lastVisibleDay.toISOString().slice(0, 10);

  const [tasks, activities] = await Promise.all([
    db.task.findMany({
      where: { day: { gte: firstDay, lte: lastDay } },
      include: { domain: { include: { projects: true } }, project: true },
    }),
    db.activity.findMany({
      where: {
        day: { gte: firstDay, lte: lastDay },
        startTime: { not: null },
      },
      include: {
        domain: { include: { projects: true } },
        task: true,
        project: true,
      },
    }),
  ]);
  return (
    <div className="w-full h-full px-5 py-2">
      <Header />
      <div className="flex flex-col items-center w-full h-full mt-5">
        <DaysRow />
        <TimesCol activities={activities} tasks={tasks} />
      </div>
    </div>
  );
}
