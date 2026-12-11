"use client";

import { motion, useReducedMotion } from "framer-motion";
import * as React from "react";
import { cn } from "@/lib/utils";

interface AttendanceRingProps {
  rate: number;
  present: number;
  late: number;
  absent: number;
  excused: number;
  total: number;
}

/** Animated circular attendance gauge using Framer Motion pathLength. */
export function AttendanceRing({
  rate,
  present,
  late,
  absent,
  excused,
  total,
}: AttendanceRingProps) {
  const reduceMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, rate));
  const strokeColor =
    clamped >= 75 ? "#10b981" : clamped >= 50 ? "#f59e0b" : "#ef4444";

  return (
    <div className="portal-surface flex flex-col items-center gap-5 rounded-2xl border border-border/80 p-5 sm:flex-row sm:items-center sm:p-6">
      <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
          <circle
            cx="60"
            cy="60"
            r="48"
            fill="none"
            stroke="currentColor"
            className="text-muted/70"
            strokeWidth="10"
          />
          <motion.circle
            cx="60"
            cy="60"
            r="48"
            fill="none"
            stroke={strokeColor}
            strokeWidth="10"
            strokeLinecap="round"
            initial={reduceMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: clamped / 100 }}
            transition={{ duration: 0.9, ease: [0.19, 1, 0.22, 1] }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-heading text-2xl font-bold tabular-nums text-foreground">
            {clamped}%
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Attendance
          </span>
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3">
          <p className="font-medium text-emerald-700 dark:text-emerald-300">Present</p>
          <p className="mt-1 font-heading text-xl font-bold tabular-nums text-foreground">
            {present}
          </p>
        </div>
        <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3">
          <p className="font-medium text-amber-700 dark:text-amber-300">Late</p>
          <p className="mt-1 font-heading text-xl font-bold tabular-nums text-foreground">
            {late}
          </p>
        </div>
        <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-3">
          <p className="font-medium text-rose-700 dark:text-rose-300">Absent</p>
          <p className="mt-1 font-heading text-xl font-bold tabular-nums text-foreground">
            {absent}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-muted/40 p-3">
          <p className="font-medium text-muted-foreground">Total Marked</p>
          <p className="mt-1 font-heading text-xl font-bold tabular-nums text-foreground">
            {total}
            {excused > 0 ? (
              <span className="ml-1 text-[10px] font-normal text-muted-foreground">
                ({excused} exc.)
              </span>
            ) : null}
          </p>
        </div>
      </div>
    </div>
  );
}

export interface BarDatum {
  label: string;
  value: number;
  max: number;
  hint?: string;
  tone?: "accent" | "success" | "amber" | "indigo";
}

const BAR_COLORS = {
  accent: "bg-gradient-to-r from-cyan-500 to-teal-500",
  success: "bg-gradient-to-r from-emerald-500 to-green-500",
  amber: "bg-gradient-to-r from-amber-500 to-orange-500",
  indigo: "bg-gradient-to-r from-indigo-500 to-blue-500",
};

/** Animated horizontal bar chart powered by Framer Motion. */
export function MotionBarChart({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle?: string;
  items: BarDatum[];
}) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="portal-surface rounded-2xl border border-border/80 p-5 space-y-4">
      <div>
        <h3 className="font-heading text-base font-semibold text-foreground">
          {title}
        </h3>
        {subtitle ? (
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        ) : null}
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-muted-foreground py-4">
          No data recorded in this period yet.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => {
            const pct = item.max > 0 ? Math.min(100, Math.round((item.value / item.max) * 100)) : 0;
            const colorClass = BAR_COLORS[item.tone ?? "indigo"];
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium text-foreground">
                    {item.label}
                  </span>
                  <span className="shrink-0 font-mono text-muted-foreground">
                    {item.hint ?? `${item.value} / ${item.max} (${pct}%)`}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <motion.div
                    className={cn("motion-shimmer h-full rounded-full", colorClass)}
                    initial={reduceMotion ? false : { width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{
                      duration: 0.65,
                      delay: idx * 0.04,
                      ease: [0.19, 1, 0.22, 1],
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface PortalHeroBannerProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  imageSrc?: string;
  imageAlt?: string;
  children?: React.ReactNode;
}

/** Modern animated dark-gradient hero strip with subtle floating motion graphics. */
export function PortalHeroBanner({
  eyebrow,
  title,
  subtitle,
  imageSrc = "/courses/data-science-ecosystem.jpg",
  imageAlt = "Learning hub visual",
  children,
}: PortalHeroBannerProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.19, 1, 0.22, 1] }}
      className="portal-hero rounded-2xl border border-white/10 p-6 sm:p-7"
    >
      <div className="relative z-10 grid items-center gap-6 lg:grid-cols-[1fr_240px]">
        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-cyan-200">
            <span className="motion-pulse-dot inline-block h-2 w-2 rounded-full bg-emerald-400 text-emerald-400" />
            {eyebrow}
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-200/90">
            {subtitle}
          </p>
          {children ? (
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              {children}
            </div>
          ) : null}
        </div>

        <div className="motion-float hidden overflow-hidden rounded-xl border border-white/15 bg-white/10 shadow-lg lg:block">
          <img
            src={imageSrc}
            alt={imageAlt}
            className="h-36 w-full object-cover opacity-95"
          />
        </div>
      </div>
    </motion.section>
  );
}
