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

const PageFrame = ({ children }: { children: React.ReactNode }) => (
  <main role="status" aria-busy="true" aria-label="Loading page" className="w-full h-full px-5 py-4">
    {children}
  </main>
);

export const HomePageSkeleton = () => (
  <PageFrame>
    <div className="flex items-center justify-between">
      <div className="space-y-2">
        <Pulse className="h-5 w-28" />
        <Pulse className="h-3 w-20" />
      </div>
      <Pulse className="h-12 w-12 rounded-full" />
    </div>
    <div className="mt-8 space-y-3">
      <Pulse className="h-8 w-56" />
      <Pulse className="h-8 w-36" />
    </div>
    <div className="mt-8 flex gap-3 overflow-hidden">
      {[0, 1, 2].map((item) => (
        <Pulse key={item} className="h-10 w-36 shrink-0 rounded-full" />
      ))}
    </div>
    <Pulse className="mt-7 h-40 w-full rounded-[26px]" />
    <div className="mt-7 flex gap-3 overflow-hidden">
      {[0, 1].map((item) => (
        <Pulse key={item} className="h-48 min-w-80 shrink-0 rounded-3xl" />
      ))}
    </div>
  </PageFrame>
);

export const CalendarPageSkeleton = () => (
  <PageFrame>
    <Pulse className="h-8 w-32" />
    <Pulse className="mt-2 h-3 w-40" />
    <div className="mt-7 flex gap-2 overflow-hidden">
      {Array.from({ length: 7 }, (_, index) => (
        <Pulse key={index} className="h-14 min-w-14 rounded-xl" />
      ))}
    </div>
    <div className="mt-7 space-y-3">
      {Array.from({ length: 7 }, (_, index) => (
        <div key={index} className="flex h-16 items-start gap-4">
          <Pulse className="h-3 w-10 rounded-md" />
          <Pulse className="h-full flex-1 rounded-xl" />
        </div>
      ))}
    </div>
  </PageFrame>
);

export const DomainsPageSkeleton = () => (
  <PageFrame>
    <div className="flex items-center justify-between">
      <div className="space-y-2">
        <Pulse className="h-8 w-32" />
        <Pulse className="h-3 w-40" />
      </div>
      <Pulse className="h-10 w-10 rounded-full" />
    </div>
    <div className="mt-10 grid grid-cols-2 gap-4">
      {Array.from({ length: 6 }, (_, index) => (
        <Pulse key={index} className="h-33 rounded-2xl" />
      ))}
    </div>
  </PageFrame>
);

export const DomainPageSkeleton = () => (
  <PageFrame>
    <div className="flex justify-center py-2">
      <Pulse className="h-6 w-36" />
    </div>
    <div className="mt-6 space-y-5">
      <Pulse className="h-40 w-full rounded-4xl" />
      <Pulse className="h-45 w-full rounded-4xl" />
      <Pulse className="h-56 w-full rounded-3xl" />
    </div>
  </PageFrame>
);

export const DomainOverviewSkeleton = () => (
  <PageFrame>
    <Pulse className="h-8 w-40" />
    <div className="mt-8 flex gap-5 overflow-hidden">
      <Pulse className="h-32 min-w-full rounded-3xl" />
      <Pulse className="h-32 min-w-full rounded-3xl" />
    </div>
    <Pulse className="mt-8 h-8 w-28" />
    <div className="mt-4 space-y-4">
      {[0, 1, 2].map((item) => (
        <Pulse key={item} className="h-28 w-full rounded-3xl" />
      ))}
    </div>
  </PageFrame>
);

export const TaskPageSkeleton = () => (
  <PageFrame>
    <div className="flex items-center justify-between">
      <Pulse className="h-12 w-12 rounded-full" />
      <Pulse className="h-6 w-36" />
      <Pulse className="h-12 w-20 rounded-full" />
    </div>
    <Pulse className="mt-8 h-44 w-full rounded-3xl" />
    <div className="mt-6 space-y-4">
      {[0, 1, 2, 3].map((item) => (
        <Pulse key={item} className="h-16 w-full rounded-2xl" />
      ))}
    </div>
  </PageFrame>
);

export const TaskInsightsPageSkeleton = () => (
  <PageFrame>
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
  </PageFrame>
);

export const RoutePageSkeleton = () => (
  <PageFrame>
    <Pulse className="h-8 w-36" />
    <Pulse className="mt-3 h-3 w-44" />
    <Pulse className="mt-8 h-40 w-full rounded-3xl" />
    <div className="mt-5 space-y-3">
      <Pulse className="h-16 w-full rounded-2xl" />
      <Pulse className="h-16 w-5/6 rounded-2xl" />
      <Pulse className="h-16 w-2/3 rounded-2xl" />
    </div>
  </PageFrame>
);
