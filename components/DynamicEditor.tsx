"use client";

import dynamic from "next/dynamic";

const EditorLoading = () => (
  <div role="status" aria-busy="true" aria-label="Loading editor" className="w-full space-y-4 p-5">
    <div aria-hidden className="h-10 w-full animate-pulse rounded-xl bg-white/8" />
    <div aria-hidden className="h-8 w-3/4 animate-pulse rounded-lg bg-white/8" />
    <div aria-hidden className="h-5 w-full animate-pulse rounded-lg bg-white/8" />
    <div aria-hidden className="h-5 w-11/12 animate-pulse rounded-lg bg-white/8" />
    <div aria-hidden className="h-5 w-2/3 animate-pulse rounded-lg bg-white/8" />
  </div>
);

export const Editor = dynamic(() => import("./editor"), {
  ssr: false,
  loading: () => <EditorLoading />,
});
