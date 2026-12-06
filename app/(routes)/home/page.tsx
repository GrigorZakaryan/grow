import { Header } from "./components/header";
import { QuickActions } from "./components/qucik-actions";
import { HomeTasks } from "./components/tasks";
import { ProductivityCard } from "./components/productivity-card";
import { Greeting } from "./components/greeting";

export default function Home() {
  return (
    <div className="w-full h-full py-2">
      <div className="relative w-full h-full overflow-y-scroll pb-40 z-5">
        <Header />
        <Greeting />

        <div className="flex items-center w-full mt-10">
          <QuickActions />
        </div>
        <ProductivityCard />
        <HomeTasks />
      </div>
    </div>
  );
}
