"use client";

const Pulse = ({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) => (
  <div
    aria-hidden="true"
    className={`animate-pulse motion-reduce:animate-none rounded-2xl bg-white/8 ${className}`}
    style={style}
  />
);

export const TaskCardsSkeleton = ({ count = 3 }: { count?: number }) => (
  <div
    className="w-full space-y-5"
    role="status"
    aria-busy="true"
    aria-label="Loading tasks"
  >
    {Array.from({ length: count }, (_, index) => (
      <div key={index} className="rounded-3xl bg-white/5 p-5">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Pulse className="h-3 w-24 rounded-md" />
            <Pulse className="h-6 w-40 rounded-md" />
          </div>
          <Pulse className="h-7 w-16 rounded-full" />
        </div>
        <Pulse className="mt-5 h-24 w-full rounded-2xl" />
        <Pulse className="mt-5 h-10 w-full rounded-full" />
      </div>
    ))}
  </div>
);

export const ProductivityCardSkeleton = () => (
  <div
    role="status"
    aria-busy="true"
    aria-label="Loading productivity"
    className="mx-5 mt-7 flex min-h-40 items-center gap-4 rounded-[26px] bg-white/7 p-5"
  >
    <div className="flex h-28 w-[42%] items-end gap-1">
      {[35, 58, 42, 78, 55, 90, 68].map((height, index) => (
        <Pulse
          key={index}
          className="flex-1 rounded-t-md rounded-b-none"
          style={{ height: `${height}%` }}
        />
      ))}
    </div>
    <div className="flex-1 space-y-3">
      <Pulse className="h-5 w-28" />
      <Pulse className="h-8 w-20" />
      <Pulse className="h-3 w-32" />
    </div>
  </div>
);

export const TaskInsightsSkeleton = () => (
  <div
    role="status"
    aria-busy="true"
    aria-label="Loading task activity"
    className="w-full h-full px-5 py-4"
  >
    <div className="flex items-center justify-between">
      <Pulse className="h-12 w-12 rounded-full" />
      <Pulse className="h-6 w-36" />
      <Pulse className="h-12 w-20 rounded-full" />
    </div>
    <Pulse className="mt-8 h-40 w-full rounded-3xl" />
    <div className="mt-5 grid grid-cols-7 gap-2">
      {Array.from({ length: 7 }, (_, index) => (
        <Pulse key={index} className="h-20 rounded-xl" />
      ))}
    </div>
  </div>
);
