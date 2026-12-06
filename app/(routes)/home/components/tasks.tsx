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

  const fetchTasks = async () => {
    try {
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      const res = await axios.get(
        `/home/api/tasks?timeZone=${encodeURIComponent(timeZone)}`,
      );

      setTasks(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  return (
    <div className="w-full mt-5">
      <div className="flex flex-col items-center gap-3 mt-4 w-full overflow-y-auto overflow-x-hidden px-5">
        {tasks && tasks.map((task) => <TaskCard2 task={task} key={task.id} />)}
        {loading && <div className="flex  rounded-2xl bg-muted min-h-50"></div>}
      </div>
    </div>
  );
};
