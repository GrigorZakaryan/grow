import { DomainProps } from "@/components/modals/task-modal";
import {
  Domain,
  Project,
  Task,
  TaskCountType,
  TaskFrequency,
  TaskStatus,
  TaskType,
} from "@/lib/generated/prisma/client";
import { create } from "zustand";

export type TaskProps = {
  id: string;
  label: string;
  description: string | null;
  recurrence: TaskType;
  frequency: TaskFrequency | null;
  status: TaskStatus;
  priority: number;
  countType: TaskCountType;
  qty: number | null;
  finalQty: number | null;
  timeMS: number | null;
  finalTimeMS: number | null;
  checked: boolean | null;
  domainId: string;
  domain: DomainProps;
  showOnCalendar: boolean;
  day: string | null;
  startTime: string | null;
  endTime: string | null;
  streakDays: number | null;
  projectId: string | null;
  project: Project | null;
  createdAt: Date;
  updatedAt: Date;
  lastResetAt: Date | null;
};

type TaskFormState = {
  task: TaskProps | null;
  openTask: boolean;
  setTask: (task: TaskProps | null) => void;
  setClose: () => void;
  setOpenTask: () => void;
};

export const useTaskForm = create<TaskFormState>((set) => ({
  task: null,
  openTask: false,
  setTask: (task) => set({ task, openTask: true }),
  setClose: () => set({ openTask: false, task: null }),
  setOpenTask: () => set({ openTask: true }),
}));
