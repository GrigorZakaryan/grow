"use client";

import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import { generateTime } from "../utils/generateDates";
import { useSelectDay } from "../store/useSelectDay";
import {
  TaskProps,
  useTaskForm,
} from "../../individual/[domainId]/stores/use-task-form";
import {
  ActivityProps,
  useActivity,
} from "../../individual/[domainId]/stores/use-activity-store";

export const TimesCol = ({
  tasks,
  activities,
}: {
  tasks: TaskProps[];
  activities: ActivityProps[];
}) => {
  const times = generateTime();
  const [currentDate, setCurrentDate] = useState<Date | null>(null);
  const { selectedDay } = useSelectDay();
  const { setTask } = useTaskForm();
  const { setActivity } = useActivity();

  useEffect(() => {
    const updateTime = () => {
      setCurrentDate(new Date());
    };

    updateTime();

    const interval = setInterval(updateTime, 60_000);

    return () => clearInterval(interval);
  }, []);

  const combineDateTime = (day: string, time: string) => {
    const [year, month, date] = day.split("-").map(Number);
    const [hours, minutes] = time.split(":").map(Number);

    return new Date(year, month - 1, date, hours, minutes);
  };

  const activitiesWithLayout = useMemo(() => {
    return activities
      .filter((activity) => activity.day === selectedDay && activity.startTime)
      .map((activity) => {
        const [hour, minute] = activity.startTime!.split(":").map(Number);
        const [endHour, endMinute] = activity.endTime
          ? activity.endTime.split(":").map(Number)
          : [hour, minute];
        const endTimeInMinutes = endHour * 60 + endMinute;
        const startTimeInMinutes = hour * 60 + minute;
        const duration =
          activity.duration !== null
            ? activity.duration / 60_000
            : endTimeInMinutes - startTimeInMinutes;

        return {
          ...activity,
          hour,
          top: (minute / 60) * 100,
          height: (duration / 60) * 100 < 10 ? 20 : (duration / 60) * 100,
        };
      });
  }, [activities, selectedDay]);

  const tasksWithLayout = useMemo(() => {
    return tasks
      .filter((task) => {
        if (task.recurrence === "REPEATING") {
          return task;
        } else if (task.day === selectedDay) {
          return task;
        }
      })
      .map((task) => {
        if (!task.day || !task.startTime || !task.endTime) {
          return null;
        }

        const startDate = combineDateTime(task.day, task.startTime);
        const endDate = combineDateTime(task.day, task.endTime);

        // Duration in minutes
        const duration = (endDate.getTime() - startDate.getTime()) / 60_000;

        // Ignore invalid/negative durations
        if (duration <= 0) {
          return null;
        }

        return {
          ...task,
          startDate,
          endDate,
          hour: startDate.getHours(),

          // Position inside the hour
          top: (startDate.getMinutes() / 60) * 100,

          // Height relative to one hour
          height: (duration / 60) * 100,
        };
      })
      .filter((task): task is NonNullable<typeof task> => task !== null);
  }, [tasks, selectedDay]);

  const tasksByHour = useMemo(() => {
    const grouped = new Map<number, typeof tasksWithLayout>();
    for (const task of tasksWithLayout) {
      const hourTasks = grouped.get(task.hour) ?? [];
      hourTasks.push(task);
      grouped.set(task.hour, hourTasks);
    }
    return grouped;
  }, [tasksWithLayout]);

  const activitiesByHour = useMemo(() => {
    const grouped = new Map<number, typeof activitiesWithLayout>();
    for (const activity of activitiesWithLayout) {
      const hourActivities = grouped.get(activity.hour) ?? [];
      hourActivities.push(activity);
      grouped.set(activity.hour, hourActivities);
    }
    return grouped;
  }, [activitiesWithLayout]);

  return (
    <div className="flex flex-col w-full h-full pb-25 pt-5">
      <div className="flex items-center w-full">
        <div className="w-15 bg-black" />
        <div className="w-full flex items-center text-center border-b pb-2">
          <div className="w-[50%]">Plan</div>
          <div className="w-[50%]">Activity</div>
        </div>
      </div>
      <div className="flex h-full w-full flex-col overflow-y-scroll pb-40">
        {times.map((time, idx) => {
          const isCurrentHour =
            currentDate !== null && currentDate.getHours() === idx;

          const currentMinutePercent = currentDate
            ? (currentDate.getMinutes() / 60) * 100
            : 0;

          const hourTasks = tasksByHour.get(idx) ?? [];
          const hourActivity = activitiesByHour.get(idx) ?? [];

          return (
            <div
              key={idx}
              className="flex h-25 min-h-25 w-full shrink-0 items-center"
            >
              {/* Time label */}
              <div className="flex h-full w-13 shrink-0 items-start justify-start pr-2">
                <span className="text-xs text-white/50">
                  {format(new Date(time), "HH:mm")}
                </span>
              </div>

              {/* Hour */}
              <div
                className={`relative h-full w-full border-l ${
                  idx === times.length - 1 ? "" : "border-b"
                }`}
              >
                {/* Tasks */}
                {hourTasks.map((task) => (
                  <div
                    onClick={() => setTask(task)}
                    key={task.id}
                    className={`absolute z-5 w-[49%] left-0 rounded-lg bg-yellow-800/20 px-3 overflow-hidden border border-black`}
                    style={{
                      top: `${task.top}%`,
                      height: `${task.height}%`,
                    }}
                  >
                    <div className="absolute w-1 h-full bg-yellow-800 rounded-l-full left-0" />
                    <h6 className="text-xs font-medium">{task.label}</h6>
                  </div>
                ))}

                {/* Activites */}
                {hourActivity.map((activity) => (
                  <div
                    onClick={() => setActivity(activity)}
                    key={activity.id}
                    className={`absolute z-5 w-[49%] right-0 rounded-lg bg-green-800/20 px-3 overflow-hidden border border-black`}
                    style={{
                      top: `${activity.top}%`,
                      height: `${activity.height}%`,
                    }}
                  >
                    <div className="absolute w-1 h-full bg-green-800 rounded-l-full left-0" />
                    <h6 className="text-xs font-medium">
                      {activity.task?.label ?? activity.label}
                    </h6>
                  </div>
                ))}
                {/* Current time line */}
                {currentDate &&
                selectedDay === currentDate.toLocaleDateString("en-CA")
                  ? isCurrentHour && (
                      <div
                        className="absolute left-0 z-10 h-px w-full bg-red-500"
                        style={{
                          top: `${currentMinutePercent}%`,
                        }}
                      >
                        <div className="absolute -left-1 top-1/2 z-10 h-2 w-2 -translate-y-1/2 rounded-full bg-red-500" />
                      </div>
                    )
                  : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
