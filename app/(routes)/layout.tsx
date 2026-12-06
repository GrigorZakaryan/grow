import { MenuBar } from "@/components/menubar";
import { RouteModalHost } from "@/components/route-modal-host";

export default async function RoutesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative w-full h-dvh overflow-hidden">
      {children}
      <MenuBar className="absolute bottom-7 transform translate-x-[-50%] left-[50%] z-50" />
      <RouteModalHost />
    </div>
  );
}
