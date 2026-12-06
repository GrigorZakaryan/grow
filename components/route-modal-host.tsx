"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { DomainProps } from "@/components/modals/task-modal";
import { useDomainForm } from "@/app/(routes)/domains/stores/use-domain-form";
import { useTaskForm } from "@/app/(routes)/individual/[domainId]/stores/use-task-form";
import { useActivity } from "@/app/(routes)/individual/[domainId]/stores/use-activity-store";
import { useProjectForm } from "@/app/(routes)/individual/[domainId]/stores/use-project-form";
import { useEditorStore } from "@/app/(routes)/individual/[domainId]/stores/use-editor";
import { useTimer } from "@/components/modals/stores/use-timer-store";

const DomainForm = dynamic(
  () => import("@/components/modals/domain-modal").then((m) => m.DomainForm),
  { ssr: false },
);
const Timer = dynamic(
  () => import("@/components/modals/timer-modal").then((m) => m.Timer),
  { ssr: false },
);
const ReflectionsForm = dynamic(
  () =>
    import("@/components/modals/reflections-modal").then(
      (m) => m.ReflectionsForm,
    ),
  { ssr: false },
);
const TaskModal = dynamic(
  () => import("@/components/modals/task-modal").then((m) => m.TaskModal),
  { ssr: false },
);
const ActivityModal = dynamic(
  () =>
    import("@/components/modals/activity-modal").then((m) => m.ActivityModal),
  { ssr: false },
);
const ProjectModal = dynamic(
  () => import("@/components/modals/project-modal").then((m) => m.ProjectModal),
  { ssr: false },
);

type MountedModals = {
  domain: boolean;
  timer: boolean;
  reflections: boolean;
  task: boolean;
  activity: boolean;
  project: boolean;
};

const initialMounted: MountedModals = {
  domain: false,
  timer: false,
  reflections: false,
  task: false,
  activity: false,
  project: false,
};

export const RouteModalHost = () => {
  const domainOpen = useDomainForm((state) => state.open);
  const timerOpen = useTimer((state) => state.open);
  const reflectionOpen = useEditorStore((state) => state.openEditor);
  const taskOpen = useTaskForm((state) => state.openTask);
  const activityOpen = useActivity((state) => state.openActivity);
  const projectOpen = useProjectForm((state) => state.openProject);

  const [mounted, setMounted] = useState(initialMounted);
  const [domains, setDomains] = useState<DomainProps[] | null>(null);

  useEffect(() => {
    setMounted((current) => ({
      domain: current.domain || domainOpen,
      timer: current.timer || timerOpen,
      reflections: current.reflections || reflectionOpen,
      task: current.task || taskOpen,
      activity: current.activity || activityOpen,
      project: current.project || projectOpen,
    }));
  }, [domainOpen, timerOpen, reflectionOpen, taskOpen, activityOpen, projectOpen]);

  useEffect(() => {
    if (!(taskOpen || activityOpen || projectOpen)) return;

    let active = true;
    fetch("/api/domain")
      .then(async (response) => {
        if (!response.ok) throw new Error("Failed to load domains");
        return (await response.json()) as DomainProps[];
      })
      .then((data) => {
        if (active) setDomains(data);
      })
      .catch((error) => {
        console.error(error);
        if (active) setDomains([]);
      });

    return () => {
      active = false;
    };
  }, [taskOpen, activityOpen, projectOpen]);

  return (
    <>
      {mounted.domain && <DomainForm />}
      {mounted.timer && <Timer />}
      {mounted.reflections && <ReflectionsForm />}
      {domains && mounted.task && <TaskModal domains={domains} />}
      {domains && mounted.activity && <ActivityModal domains={domains} />}
      {domains && mounted.project && <ProjectModal domains={domains} />}
    </>
  );
};
