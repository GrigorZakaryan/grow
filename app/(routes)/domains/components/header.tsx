"use client";

import { format } from "date-fns";
import { Plus } from "lucide-react";
import { useDomainForm } from "../stores/use-domain-form";

export const Header = () => {
  const { setOpen } = useDomainForm();
  return (
    <header>
      <div className="w-full flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">
            Domains
          </h1>
          <p className="text-xs opacity-50">
            {format(new Date(), "EEEE, dd  MMM")}
          </p>
        </div>
        <button
          onClick={() => setOpen()}
          className="flex items-center justify-center border border-black/10 dark:border-white/10 rounded-full p-2 bg-black/10 dark:bg-white/20 active:bg-black/20 dark:active:bg-white/50 transition active:scale-150 duration-200"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
