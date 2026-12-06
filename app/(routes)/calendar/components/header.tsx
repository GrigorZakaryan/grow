"use client";

import { format } from "date-fns";

export const Header = () => {
  return (
    <header className="pb-3 bg-black/50">
      <div>
        <h1 className="text-2xl font-semibold">
          Calendar
        </h1>
        <p className="text-xs opacity-50">
          {format(new Date(), "EEEE, dd  MMM")}
        </p>
      </div>
    </header>
  );
};
