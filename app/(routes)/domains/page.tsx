import { Header } from "./components/header";
import db from "@/lib/db";
import { DomainCard } from "./components/domain-card";

export default async function Domains() {
  const domains = await db.domain.findMany({
    select: {
      id: true,
      label: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { tasks: true } },
    },
  });
  return (
    <div className="w-full h-dvh px-5 py-2 overflow-hidden">
      <Header />
      <div className="grid grid-cols-2 gap-4 mt-10 pb-26">
        {domains.length ? (
          domains.map((domain) => <DomainCard key={domain.id} domain={domain} />)
        ) : (
          <div className="col-span-2 rounded-3xl border border-white/10 bg-white/5 px-5 py-8 text-center">
            <p className="font-medium">Start with a domain</p>
            <p className="mt-1 text-sm text-white/50">
              Add one to organize your goals and tasks.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
