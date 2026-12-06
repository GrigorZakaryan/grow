"use client";

import axios from "axios";
import { format, parseISO } from "date-fns";
import { useEffect, useId, useMemo, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { ProductivityCardSkeleton } from "@/components/ui/client-skeletons";

type ProductivityDay = {
  date: string;
  activities: number;
};

type ProductivityResponse = {
  days: ProductivityDay[];
  previousTotal: number;
};

const tooltipStyle = {
  backgroundColor: "#111111",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "12px",
  color: "white",
};

export const ProductivityCard = () => {
  const gradientId = useId().replace(/:/g, "");
  const [days, setDays] = useState<ProductivityDay[]>([]);
  const [previousTotal, setPreviousTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setLoading(true);
    setError(false);

    axios
      .get<ProductivityResponse>(
        `/home/api/productivity?timeZone=${encodeURIComponent(timeZone)}`,
      )
      .then(({ data }) => {
        if (!active) return;
        setDays(data.days);
        setPreviousTotal(data.previousTotal);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const summary = useMemo(() => {
    const total = days.reduce((sum, day) => sum + day.activities, 0);
    const percentChange = previousTotal
      ? Math.round(((total - previousTotal) / previousTotal) * 100)
      : total > 0
        ? null
        : 0;

    return { total, average: (total / 7).toFixed(1), percentChange };
  }, [days, previousTotal]);

  if (loading) return <ProductivityCardSkeleton />;

  return (
    <section
      className="mx-5 mt-7 flex min-h-40 items-center gap-4 rounded-[26px] bg-white/7 p-5"
      aria-labelledby="productivity-title"
    >
      <div className="h-28 min-w-0 w-[42%] shrink-0">
        {error ? (
          <div className="flex h-full items-center justify-center text-center text-xs text-white/50">
            Chart unavailable
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={days}
              margin={{ top: 8, right: 0, left: 0, bottom: 0 }}
              barCategoryGap="22%"
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#55f56a" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#12351b" stopOpacity={0.45} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" hide />
              <Tooltip
                contentStyle={tooltipStyle}
                labelFormatter={(date) =>
                  format(parseISO(String(date)), "EEE, d MMM")
                }
                formatter={(value) => [`${value}`, "Activities"]}
                cursor={{ fill: "rgba(255,255,255,0.04)" }}
              />
              <Bar
                dataKey="activities"
                name="Activities"
                fill={`url(#${gradientId})`}
                radius={[5, 5, 0, 0]}
                minPointSize={2}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h2
          id="productivity-title"
          className="truncate text-lg font-medium text-white/90"
        >
          Productivity
        </h2>
        {loading ? (
          <div className="mt-3 h-9 w-28 animate-pulse rounded-lg bg-white/6" />
        ) : error ? (
          <div className="mt-2">
            <p className="text-sm text-white/50">Could not load activity.</p>
            <button
              onClick={() => setReloadKey((key) => key + 1)}
              className="mt-2 text-xs text-white/70 underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
              <span className="text-3xl font-semibold tracking-tight tabular-nums text-white">
                {summary.total}
              </span>
              {summary.percentChange === null ? (
                <span className="text-sm font-semibold text-emerald-300">
                  NEW
                </span>
              ) : summary.percentChange !== 0 ? (
                <span
                  className={`text-sm font-semibold tabular-nums ${summary.percentChange > 0 ? "text-emerald-300" : "text-rose-300"}`}
                >
                  {summary.percentChange > 0 ? "↑" : "↓"}{" "}
                  {Math.abs(summary.percentChange)}%
                </span>
              ) : null}
            </div>
            <p className="mt-1 truncate text-sm text-white/45">
              Avg. {summary.average} activities / day
            </p>
          </>
        )}
      </div>
    </section>
  );
};
