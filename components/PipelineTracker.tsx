"use client";

import { Loader2, CheckCircle2, Circle } from "lucide-react";

export interface StageInfo {
  id: number;
  name: string;
  status: "pending" | "loading" | "done";
  ms?: number;
}

const STAGE_NAMES = [
  "Intent Clustering",
  "SERP Gap Analysis",
  "Prompt Construction",
  "Blog Generation",
  "SEO Validation",
];

export function getInitialStages(): StageInfo[] {
  return STAGE_NAMES.map((name, i) => ({
    id: i + 1,
    name,
    status: "pending" as const,
  }));
}

export default function PipelineTracker({ stages }: { stages: StageInfo[] }) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-cyan-400 mb-4">
        Pipeline Progress
      </h3>
      {stages.map((stage, idx) => (
        <div
          key={stage.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-all duration-500 ${
            stage.status === "done"
              ? "border-green-500/30 bg-green-500/5"
              : stage.status === "loading"
              ? "border-cyan-500/40 bg-cyan-500/5"
              : "border-white/5 bg-white/[0.02]"
          }`}
          style={{
            animationDelay: `${idx * 100}ms`,
          }}
        >
          <div className="flex-shrink-0">
            {stage.status === "done" && (
              <CheckCircle2 className="w-5 h-5 text-green-400" />
            )}
            {stage.status === "loading" && (
              <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
            )}
            {stage.status === "pending" && (
              <Circle className="w-5 h-5 text-white/20" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span
                className={`text-sm font-medium ${
                  stage.status === "done"
                    ? "text-green-300"
                    : stage.status === "loading"
                    ? "text-cyan-300"
                    : "text-white/40"
                }`}
              >
                Stage {stage.id}: {stage.name}
              </span>
              {stage.status === "done" && stage.ms !== undefined && (
                <span className="text-xs text-green-400/70 font-mono">
                  {stage.ms.toLocaleString()}ms
                </span>
              )}
            </div>

            {stage.status === "loading" && (
              <div className="mt-2 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-500 to-cyan-300 rounded-full animate-pulse w-2/3" />
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
