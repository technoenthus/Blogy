"use client";

import { useState, useRef, useCallback } from "react";
import { Sparkles, Zap } from "lucide-react";
import PipelineTracker, {
  StageInfo,
  getInitialStages,
} from "@/components/PipelineTracker";
import BlogOutput from "@/components/BlogOutput";
import SEODashboard from "@/components/SEODashboard";
import { SEOMetrics, computeMetricCards, getWordCount } from "@/lib/seo-validator";

const INTENTS = ["Informational", "Commercial", "Navigational"];
const AUDIENCES = ["Startups", "D2C Brands", "SaaS", "Enterprises"];
const TONES = ["Authority", "Conversational", "Technical"];

export default function Home() {
  const [keyword, setKeyword] = useState("");
  const [intent, setIntent] = useState(INTENTS[0]);
  const [audience, setAudience] = useState(AUDIENCES[0]);
  const [tone, setTone] = useState(TONES[0]);
  const [geoIndia, setGeoIndia] = useState(true);

  const [stages, setStages] = useState<StageInfo[]>(getInitialStages());
  const [generating, setGenerating] = useState(false);
  const [blogContent, setBlogContent] = useState("");
  const [seoMetrics, setSeoMetrics] = useState<SEOMetrics | null>(null);
  const [totalMs, setTotalMs] = useState(0);
  const [activeTab, setActiveTab] = useState<"blog" | "seo">("blog");
  const [error, setError] = useState("");

  const abortRef = useRef<AbortController | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!keyword.trim()) return;

    setGenerating(true);
    setError("");
    setBlogContent("");
    setSeoMetrics(null);
    setTotalMs(0);
    setStages(getInitialStages());
    setActiveTab("blog");

    abortRef.current = new AbortController();
    const globalStart = Date.now();

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword, intent, audience, tone, geoIndia }),
        signal: abortRef.current.signal,
      });

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response stream");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const cleaned = line.replace(/^data: /, "").trim();
          if (!cleaned) continue;

          try {
            const event = JSON.parse(cleaned);

            if (event.status === "error") {
              setError(event.data?.error || "An error occurred");
              setGenerating(false);
              return;
            }

            if (event.status === "complete") {
              setTotalMs(Date.now() - globalStart);
              setGenerating(false);
              setActiveTab("seo");
              return;
            }

            const stageIdx = event.stage - 1;

            if (event.status === "loading") {
              setStages((prev) =>
                prev.map((s, i) =>
                  i === stageIdx ? { ...s, status: "loading" } : s
                )
              );
            }

            if (event.status === "done") {
              setStages((prev) =>
                prev.map((s, i) =>
                  i === stageIdx
                    ? { ...s, status: "done", ms: event.ms }
                    : s
                )
              );

              // Capture blog content from stage 4
              if (event.stage === 4 && event.data?.blog) {
                setBlogContent(event.data.blog);
              }

              // Capture SEO metrics from stage 5
              if (event.stage === 5) {
                setSeoMetrics(event.data as SEOMetrics);
              }
            }
          } catch {
            // Skip malformed events
          }
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        setError(err.message);
      }
    } finally {
      setGenerating(false);
    }
  }, [keyword, intent, audience, tone, geoIndia]);

  const wordCount = blogContent ? getWordCount(blogContent) : 0;
  const metricCards = seoMetrics
    ? computeMetricCards(seoMetrics, keyword)
    : [];

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-white">
      {/* Cyan glow top border */}
      <div className="h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_20px_rgba(0,212,255,0.3)]" />

      {/* Header */}
      <header className="border-b border-white/5 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <Zap className="w-6 h-6 text-cyan-400" />
          <h1 className="text-xl font-bold tracking-tight">
            <span className="text-cyan-400">Blogy</span>
            <span className="text-white/60 font-normal ml-2 text-sm">
              AI Blog Engine
            </span>
          </h1>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT PANEL */}
          <div className="lg:col-span-4 space-y-6">
            {/* Input card */}
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5 space-y-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-white/50">
                Configuration
              </h2>

              {/* Keyword input */}
              <div>
                <label className="block text-xs text-white/40 mb-1.5">
                  Target Keyword
                </label>
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="e.g. Best AI Blog Automation Tool in India"
                  className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !generating) handleGenerate();
                  }}
                />
              </div>

              {/* Dropdowns */}
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block text-xs text-white/40 mb-1.5">
                    Content Intent
                  </label>
                  <select
                    value={intent}
                    onChange={(e) => setIntent(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-white/80 focus:outline-none focus:border-cyan-500/50 transition-all"
                  >
                    {INTENTS.map((i) => (
                      <option key={i} value={i} className="bg-[#1a1a1a]">
                        {i}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-white/40 mb-1.5">
                    Target Audience
                  </label>
                  <select
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-white/80 focus:outline-none focus:border-cyan-500/50 transition-all"
                  >
                    {AUDIENCES.map((a) => (
                      <option key={a} value={a} className="bg-[#1a1a1a]">
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-white/40 mb-1.5">
                    Tone
                  </label>
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-white/80 focus:outline-none focus:border-cyan-500/50 transition-all"
                  >
                    {TONES.map((t) => (
                      <option key={t} value={t} className="bg-[#1a1a1a]">
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* GEO Toggle */}
              <div className="flex items-center justify-between py-2">
                <div>
                  <span className="text-sm text-white/70">GEO Mode</span>
                  <span className="text-xs text-white/30 ml-2">India</span>
                </div>
                <button
                  onClick={() => setGeoIndia(!geoIndia)}
                  className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
                    geoIndia ? "bg-cyan-500" : "bg-white/10"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${
                      geoIndia ? "translate-x-5" : ""
                    }`}
                  />
                </button>
              </div>

              {/* Generate button */}
              <button
                onClick={handleGenerate}
                disabled={generating || !keyword.trim()}
                className={`w-full py-3 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 ${
                  generating
                    ? "bg-cyan-500/20 text-cyan-300 cursor-not-allowed"
                    : keyword.trim()
                    ? "bg-cyan-500 text-black hover:bg-cyan-400 hover:shadow-[0_0_30px_rgba(0,212,255,0.3)] active:scale-[0.98]"
                    : "bg-white/5 text-white/20 cursor-not-allowed"
                }`}
              >
                {generating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-cyan-300/30 border-t-cyan-300 rounded-full animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Blog
                  </>
                )}
              </button>

              {error && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
                  {error}
                </div>
              )}
            </div>

            {/* Pipeline tracker */}
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5">
              <PipelineTracker stages={stages} />
            </div>
          </div>

          {/* RIGHT PANEL */}
          <div className="lg:col-span-8">
            <div className="rounded-xl border border-white/10 bg-white/[0.02] overflow-hidden">
              {/* Tabs */}
              <div className="flex border-b border-white/5">
                <button
                  onClick={() => setActiveTab("blog")}
                  className={`flex-1 py-3 text-sm font-medium transition-all ${
                    activeTab === "blog"
                      ? "text-cyan-400 border-b-2 border-cyan-400 bg-cyan-500/5"
                      : "text-white/40 hover:text-white/60"
                  }`}
                >
                  Blog Output
                </button>
                <button
                  onClick={() => setActiveTab("seo")}
                  className={`flex-1 py-3 text-sm font-medium transition-all relative ${
                    activeTab === "seo"
                      ? "text-cyan-400 border-b-2 border-cyan-400 bg-cyan-500/5"
                      : "text-white/40 hover:text-white/60"
                  }`}
                >
                  SEO Dashboard
                  {seoMetrics && (
                    <span className="ml-2 w-2 h-2 inline-block rounded-full bg-green-400 animate-pulse" />
                  )}
                </button>
              </div>

              {/* Tab content */}
              <div className="p-5 min-h-[500px]">
                {activeTab === "blog" ? (
                  <BlogOutput content={blogContent} wordCount={wordCount} />
                ) : (
                  <SEODashboard
                    metrics={metricCards}
                    totalMs={totalMs}
                    wordCount={wordCount}
                    visible={!!seoMetrics}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
