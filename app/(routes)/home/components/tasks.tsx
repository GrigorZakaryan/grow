"use client";
import {
  Domain,
  Project,
  TaskCountType,
  TaskFrequency,
  TaskStatus,
  TaskType,
} from "@/lib/generated/prisma/client";
import axios from "axios";
import { useEffect, useState } from "react";
import { TaskCard, TaskCard2 } from "./task-card";
import { TaskProps } from "../../individual/[domainId]/stores/use-task-form";

export const HomeTasks = () => {
  const [tasks, setTasks] = useState<TaskProps[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchTasks = async () => {
    setLoading(true);
    setError(false);
    try {
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      const res = await axios.get(
        `/home/api/tasks?timeZone=${encodeURIComponent(timeZone)}`,
      );

      setTasks(res.data);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  return (
    <div className="w-full mt-5">
      <div className="flex items-center gap-3 mt-4 w-full overflow-x-auto px-5">
        {tasks && tasks.map((task) => <TaskCard2 task={task} key={task.id} />)}
        {!loading && !error && tasks.length === 0 && (
          <div className="min-w-72 rounded-2xl bg-white/5 p-5 text-sm text-white/55">
            Nothing planned for today. Add a task when you’re ready.
          </div>
        )}
        {loading &&
          [0, 1].map((item) => (
            <div
              key={item}
              aria-hidden="true"
              className="min-w-80 rounded-3xl bg-white/5 p-5"
            >
              <div className="h-4 w-28 animate-pulse motion-reduce:animate-none rounded bg-white/10" />
              <div className="mt-3 h-6 w-40 animate-pulse motion-reduce:animate-none rounded bg-white/10" />
              <div className="mt-6 h-24 animate-pulse motion-reduce:animate-none rounded-2xl bg-white/10" />
              <div className="mt-5 h-3 w-full animate-pulse motion-reduce:animate-none rounded bg-white/10" />
            </div>
          ))}
        {!loading && error && (
          <div role="status" className="min-w-72 rounded-2xl bg-white/5 p-5 text-sm text-white/60">
            Tasks couldn’t load. <button className="underline" onClick={fetchTasks}>Try again</button>
          </div>
        )}
      </div>
    </div>
  );
};
