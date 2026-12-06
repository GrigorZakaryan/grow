"use client";

import { useEffect } from "react";

export default function RouteError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-lg font-semibold">This page couldn’t load</h1>
      <p className="max-w-sm text-sm text-white/55">
        Try again. Your saved information is still there.
      </p>
      <button
        onClick={() => unstable_retry()}
        className="mt-2 rounded-full border border-white/15 px-5 py-2 text-sm transition hover:bg-white/10"
      >
        Try again
      </button>
    </div>
  );
}
