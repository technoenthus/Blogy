"use client";

import { MetricCard } from "@/lib/seo-validator";
import {
  BarChart3,
  BookOpen,
  Search,
  Bot,
  Globe,
  Link,
  Heading,
  Megaphone,
} from "lucide-react";

const ICONS = [BarChart3, BookOpen, Search, Bot, Globe, Link, Heading, Megaphone];

interface SEODashboardProps {
  metrics: MetricCard[];
  totalMs: number;
  wordCount: number;
  visible: boolean;
}

const STATUS_COLORS = {
  pass: {
    border: "border-green-500/30",
    bg: "bg-green-500/5",
    text: "text-green-400",
    glow: "shadow-green-500/10",
    badge: "bg-green-500/20 text-green-300",
  },
  warn: {
    border: "border-yellow-500/30",
    bg: "bg-yellow-500/5",
    text: "text-yellow-400",
    glow: "shadow-yellow-500/10",
    badge: "bg-yellow-500/20 text-yellow-300",
  },
  fail: {
    border: "border-red-500/30",
    bg: "bg-red-500/5",
    text: "text-red-400",
    glow: "shadow-red-500/10",
    badge: "bg-red-500/20 text-red-300",
  },
};

const CHECKLIST = [
  "Meta title includes primary keyword",
  "Meta description under 160 characters",
  "All images have alt text",
  "Internal links point to live pages",
  "Schema markup added for article",
];

export default function SEODashboard({
  metrics,
  totalMs,
  wordCount,
  visible,
}: SEODashboardProps) {
  if (!visible) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-white/30 py-20">
        <BarChart3 className="w-12 h-12 mb-4" />
        <p className="text-sm">SEO metrics will appear after generation completes</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary bar */}
      <div className="flex gap-4 flex-wrap">
        <div className="px-4 py-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
          <span className="text-xs text-cyan-400/70">Total Time</span>
          <p className="text-lg font-mono text-cyan-300">{(totalMs / 1000).toFixed(1)}s</p>
        </div>
        <div className="px-4 py-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20">
          <span className="text-xs text-cyan-400/70">Word Count</span>
          <p className="text-lg font-mono text-cyan-300">{wordCount.toLocaleString()}</p>
        </div>
      </div>

      {/* Metric cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {metrics.map((metric, idx) => {
          const colors = STATUS_COLORS[metric.status];
          const Icon = ICONS[idx] || BarChart3;
          return (
            <div
              key={metric.label}
              className={`p-4 rounded-xl border ${colors.border} ${colors.bg} shadow-lg ${colors.glow} transition-all duration-500 opacity-0 animate-fadeIn`}
              style={{ animationDelay: `${idx * 100}ms`, animationFillMode: "forwards" }}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${colors.text}`} />
                  <span className="text-sm font-medium text-white/80">{metric.label}</span>
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-semibold ${colors.badge}`}
                >
                  {metric.status.toUpperCase()}
                </span>
              </div>
              <p className={`text-2xl font-bold font-mono ${colors.text}`}>{metric.value}</p>
              <p className="text-xs text-white/30 mt-1">{metric.description}</p>
            </div>
          );
        })}
      </div>

      {/* Publish checklist */}
      <div className="p-4 rounded-xl border border-white/10 bg-white/[0.02]">
        <h4 className="text-sm font-semibold text-white/70 mb-3">Publish Checklist</h4>
        <div className="space-y-2">
          {CHECKLIST.map((item) => (
            <label key={item} className="flex items-center gap-2 text-sm text-white/50 cursor-pointer group">
              <input
                type="checkbox"
                className="rounded border-white/20 bg-white/5 text-cyan-500 focus:ring-cyan-500/30 w-4 h-4"
              />
              <span className="group-hover:text-white/70 transition-colors">{item}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
