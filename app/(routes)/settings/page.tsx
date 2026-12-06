import { PushNotifications } from "./push-notifications";

export default function SettingsPage() {
  return (
    <main className="h-full overflow-y-auto px-5 py-8 text-white">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <header>
          <h1 className="text-2xl font-semibold">Settings</h1>
          <p className="mt-1 text-sm text-white/60">Manage how Grow reminds you.</p>
        </header>
        <PushNotifications />
      </div>
    </main>
  );
}
