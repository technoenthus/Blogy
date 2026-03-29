export interface SEOMetrics {
  keyword_density_percent: number;
  flesch_kincaid_score: number;
  snippet_eligibility: "HIGH" | "MEDIUM" | "LOW";
  ai_detection_risk_percent: number;
  geo_optimized: boolean;
  internal_link_count: number;
  h_tag_score: "PASS" | "FAIL";
  cta_present: boolean;
  word_count: number;
  seo_overall_score: number;
}

export interface MetricCard {
  label: string;
  value: string | number;
  status: "pass" | "warn" | "fail";
  description: string;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function computeMetricCards(metrics: SEOMetrics, keyword: string): MetricCard[] {
  const kd = metrics.keyword_density_percent;
  const fk = metrics.flesch_kincaid_score;
  const ai = metrics.ai_detection_risk_percent;

  return [
    {
      label: "Keyword Density",
      value: `${kd.toFixed(1)}%`,
      status: kd >= 1.2 && kd <= 1.8 ? "pass" : kd >= 0.8 && kd <= 2.2 ? "warn" : "fail",
      description: "Target: 1.2–1.8%",
    },
    {
      label: "Readability Score",
      value: fk,
      status: fk >= 60 && fk <= 70 ? "pass" : fk >= 50 && fk <= 80 ? "warn" : "fail",
      description: "Flesch-Kincaid (target: 60–70)",
    },
    {
      label: "Snippet Eligibility",
      value: metrics.snippet_eligibility,
      status: metrics.snippet_eligibility === "HIGH" ? "pass" : metrics.snippet_eligibility === "MEDIUM" ? "warn" : "fail",
      description: "Definition block + list detected",
    },
    {
      label: "AI Detection Risk",
      value: `${ai}%`,
      status: ai <= 25 ? "pass" : ai <= 50 ? "warn" : "fail",
      description: "Based on sentence variation score",
    },
    {
      label: "GEO Optimization",
      value: metrics.geo_optimized ? "Optimized" : "Missing",
      status: metrics.geo_optimized ? "pass" : "fail",
      description: "India-specific terms (INR, crore, lakh)",
    },
    {
      label: "Internal Links",
      value: metrics.internal_link_count,
      status: metrics.internal_link_count >= 3 ? "pass" : metrics.internal_link_count >= 1 ? "warn" : "fail",
      description: "[INTERNAL LINK] placeholders found",
    },
    {
      label: "H-Tag Structure",
      value: metrics.h_tag_score,
      status: metrics.h_tag_score === "PASS" ? "pass" : "fail",
      description: "H1 present, 3+ H2s, H3s used",
    },
    {
      label: "CTA Presence",
      value: metrics.cta_present ? "Found" : "Missing",
      status: metrics.cta_present ? "pass" : "fail",
      description: "CTA paragraph near end of blog",
    },
  ];
}

export function getWordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}
