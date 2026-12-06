import { DomainProps } from "@/components/modals/task-modal";
import {
  Activity,
  Project,
  Task,
} from "@/lib/generated/prisma/client";
import { create } from "zustand";

export type ActivityProps = Activity & {
  domain: DomainProps | null;
  project: Project | null;
  task: Task | null;
};

type ActivityStoreState = {
  activity: ActivityProps | null;
  openActivity: boolean;
  setActivity: (activity: ActivityProps | null) => void;
  setClose: () => void;
  setOpenActivity: () => void;
};

export const useActivity = create<ActivityStoreState>((set) => ({
  activity: null,
  openActivity: false,
  setClose: () => set({ openActivity: false }),
  setActivity: (activity: ActivityProps | null) =>
    set({ activity, openActivity: true }),
  setOpenActivity: () => set({ openActivity: true }),
}));
