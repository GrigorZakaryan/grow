import db from "@/lib/db";
import { Relfections } from "./components/reflections/reflections";
import { redirect } from "next/navigation";
import { DomainHeader } from "./components/header";
import { Tasks } from "./components/tasks/tasks";

export default async function DomainPage({
  params,
}: {
  params: Promise<{ domainId: string }>;
}) {
  const { domainId } = await params;
  const today = new Date().toISOString().slice(0, 10);
  const firstDay = new Date(`${today}T00:00:00.000Z`);
  firstDay.setUTCDate(firstDay.getUTCDate() - 6);
  const firstDayString = firstDay.toISOString().slice(0, 10);

  const [domain, tasks] = await Promise.all([
    db.domain.findUnique({ where: { id: domainId } }),
    db.task.findMany({
      where: { domainId },
      select: {
        finalTimeMS: true,
        activity: {
          where: { day: { gte: firstDayString, lte: today } },
          select: { duration: true },
        },
      },
    }),
  ]);

  if (!domain) redirect("/domains");

  const weekTotalPlannedScore = tasks.reduce(
    (acc, curr) => Number(acc) + Number(curr.finalTimeMS ?? 0),
    0,
  );

  const weekTotalCompletedScore = tasks.reduce(
    (acc, curr) =>
      acc +
      curr.activity.reduce(
        (acc, curr) => Number(acc) + Number(curr.duration ?? 0),
        0,
      ),
    0,
  );

  return (
    <div className="flex flex-col w-full h-dvh overflow-hidden relative">
      <DomainHeader domain={domain} />
      <div className="flex-1 flex w-full h-full overflow-x-auto overflow-y-hidden snap-x snap-mandatory touch-pan-x scrollbar-hide scroll-smooth">
        <div className="min-w-full snap-center px-5 pt-5 shrink-0">
          {weekTotalPlannedScore * 7}/{weekTotalCompletedScore}-
          {(weekTotalCompletedScore / (weekTotalPlannedScore * 7)) * 100}
        </div>
        <Tasks domain={domain} />
        <Relfections domain={domain} />
      </div>
    </div>
  );
}
