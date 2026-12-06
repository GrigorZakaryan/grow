"use client";

import { useEffect, useState } from "react";

type Settings = {
  timeZone: string;
  reminderMinutes: number;
  configured: boolean;
  vapidConfigured: boolean;
};

const REMINDER_OPTIONS = [0, 5, 10, 15, 30, 60];

function encodeApplicationKey(key: string) {
  const padding = "=".repeat((4 - (key.length % 4)) % 4);
  const base64 = (key + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  return Uint8Array.from(raw, (character) => character.charCodeAt(0));
}

export function PushNotifications() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [supported, setSupported] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function initialize() {
      const browserSupportsPush =
        "serviceWorker" in navigator &&
        "PushManager" in window &&
        "Notification" in window;
      if (!browserSupportsPush) {
        if (active) {
          setSupported(false);
          setLoading(false);
        }
        return;
      }

      try {
        const [settingsResponse, registration] = await Promise.all([
          fetch("/api/push/settings"),
          navigator.serviceWorker.register("/sw.js", {
            scope: "/",
            updateViaCache: "none",
          }),
        ]);
        const result = await settingsResponse.json();
        const localSubscription = await registration.pushManager.getSubscription();
        if (!active) return;

        setSupported(true);
        setSubscription(localSubscription);
        setSettings({
          ...result,
          timeZone: result.configured
            ? result.timeZone
            : Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        });
      } catch {
        if (active) setMessage("Could not load notification settings.");
      } finally {
        if (active) setLoading(false);
      }
    }
    initialize();
    return () => {
      active = false;
    };
  }, []);

  async function saveSettings(nextSettings: Settings) {
    const response = await fetch("/api/push/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        timeZone: nextSettings.timeZone,
        reminderMinutes: nextSettings.reminderMinutes,
      }),
    });
    if (!response.ok) throw new Error("Could not save notification settings.");
    setSettings({ ...nextSettings, configured: true });
  }

  async function enableNotifications() {
    if (!settings) return;
    setBusy(true);
    setMessage("");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        throw new Error("Allow notifications in your browser to enable reminders.");
      }

      await saveSettings(settings);
      const keyResponse = await fetch("/api/push/key");
      const keyResult = await keyResponse.json();
      if (!keyResponse.ok) throw new Error(keyResult.error || "Push is not configured.");

      const registration = await navigator.serviceWorker.ready;
      const nextSubscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: encodeApplicationKey(keyResult.publicKey),
      });
      const saveResponse = await fetch("/api/push/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextSubscription.toJSON()),
      });
      if (!saveResponse.ok) throw new Error("Could not save this device subscription.");

      setSubscription(nextSubscription);
      setMessage("Task reminders are enabled on this device.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not enable reminders.");
    } finally {
      setBusy(false);
    }
  }

  async function disableNotifications() {
    if (!subscription) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/push/subscriptions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: subscription.endpoint }),
      });
      if (!response.ok) throw new Error("Could not remove this device subscription.");
      await subscription.unsubscribe();
      setSubscription(null);
      setMessage("Task reminders are disabled on this device.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not disable reminders.");
    } finally {
      setBusy(false);
    }
  }

  async function sendTestNotification() {
    if (!subscription) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/push/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: subscription.endpoint }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not send test notification.");
      setMessage("Test notification sent. Check Notification Center if it is not visible.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not send test notification.");
    } finally {
      setBusy(false);
    }
  }

  async function updateReminderMinutes(reminderMinutes: number) {
    if (!settings) return;
    const previous = settings;
    const next = { ...settings, reminderMinutes };
    setSettings(next);
    try {
      await saveSettings(next);
      setMessage("Reminder timing saved.");
    } catch (error) {
      setSettings(previous);
      setMessage(error instanceof Error ? error.message : "Could not save reminder timing.");
    }
  }

  return (
    <section className="w-full max-w-2xl rounded-3xl border border-white/10 bg-white/5 p-6 text-white">
      <h2 className="text-lg font-semibold">Task reminders</h2>
      <p className="mt-2 text-sm text-white/65">
        Get a browser notification at the planned start time, or choose how early it arrives.
      </p>

      {loading ? (
        <p className="mt-5 text-sm text-white/60">Loading notification settings…</p>
      ) : !supported ? (
        <p className="mt-5 text-sm text-white/60">
          This browser does not support Web Push notifications.
        </p>
      ) : (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <label className="text-sm" htmlFor="reminder-minutes">Remind me</label>
            <select
              id="reminder-minutes"
              value={settings?.reminderMinutes ?? 0}
              disabled={busy || !settings}
              onChange={(event) => updateReminderMinutes(Number(event.target.value))}
              className="rounded-xl border border-white/15 bg-black px-3 py-2 text-sm"
            >
              {REMINDER_OPTIONS.map((minutes) => (
                <option key={minutes} value={minutes}>
                  {minutes === 0 ? "at the start time" : `${minutes} minutes before`}
                </option>
              ))}
            </select>
          </div>
          <p className="mt-3 text-xs text-white/45">
            Schedule time zone: {settings?.timeZone ?? "your device time zone"}
          </p>
          <div className="mt-5">
            {subscription ? (
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={sendTestNotification}
                  className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-black hover:bg-white/85 disabled:opacity-50"
                >
                  {busy ? "Sending…" : "Send test notification"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={disableNotifications}
                  className="rounded-xl border border-white/20 px-4 py-2 text-sm hover:bg-white/10 disabled:opacity-50"
                >
                  Turn off on this device
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={busy || !settings?.vapidConfigured}
                onClick={enableNotifications}
                className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-black hover:bg-white/85 disabled:opacity-50"
              >
                {busy ? "Enabling…" : "Enable task reminders"}
              </button>
            )}
          </div>
          {!settings?.vapidConfigured && (
            <p className="mt-3 text-sm text-amber-300">
              The server needs VAPID keys before notifications can be enabled.
            </p>
          )}
        </>
      )}
      {message && <p role="status" className="mt-4 text-sm text-white/70">{message}</p>}
    </section>
  );
}
