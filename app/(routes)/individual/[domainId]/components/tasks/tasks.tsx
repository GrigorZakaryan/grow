"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { Activity, Domain } from "@/lib/generated/prisma/client";
import { TaskCardsSkeleton } from "@/components/ui/client-skeletons";
import { TaskCard } from "@/app/(routes)/home/components/task-card";
import { TaskProps } from "../../stores/use-task-form";

type TaskWithActivities = TaskProps & { activity: Activity[] };

export const Tasks = ({ domain }: { domain: Domain }) => {
  const [tasks, setTasks] = useState<TaskWithActivities[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    setError(false);
    try {
      const localTime = new Date().toISOString();
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const res = await axios.get(
        `/individual/${domain.id}/api/tasks?localTime=${encodeURIComponent(localTime)}&timeZone=${encodeURIComponent(timeZone)}`,
      );
      setTasks(res.data);
    } catch (err) {
      console.error(err);
      setError(true);
      // Handle redirect or error state here
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [domain.id]);

  if (loading) {
    return (
      <div className="min-w-full h-full snap-center px-5 shrink-0 relative">
        <h2 className="font-semibold text-2xl py-3">Tasks</h2>
        <TaskCardsSkeleton count={3} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-w-full h-full snap-center px-5 shrink-0 relative">
        <h2 className="font-semibold text-2xl py-3">Tasks</h2>
        <div role="alert" className="rounded-2xl bg-white/5 p-5 text-sm text-white/60">
          Tasks couldn’t load. <button className="underline" onClick={fetchTasks}>Try again</button>
        </div>
      </div>
    );
  }

  return (
    <div
      id="tasks"
      className="min-w-full h-full snap-center px-5 shrink-0 relative"
    >
      <div className="flex flex-col items-start w-full h-full">
        <h2 className="font-semibold text-2xl py-3">Tasks</h2>
        <div className="flex flex-col items-center gap-5 mt-3 w-full h-full overflow-y-auto pb-5">
          {tasks &&
            tasks.map((task) => (
              <TaskCard
                onTaskUpdate={fetchTasks}
                task={task}
                activities={task.activity}
                key={task.id}
              />
            ))}
          {tasks.length === 0 && (
            <div className="w-full rounded-2xl bg-white/5 p-5 text-sm text-white/55">
              No tasks here yet. Use the + button to add one.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
