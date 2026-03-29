import { callClaude } from "@/lib/anthropic";
import {
  intentClusteringPrompt,
  serpGapPrompt,
  promptConstructionPrompt,
  blogGenerationPrompt,
  seoValidationPrompt,
} from "@/lib/prompt-templates";

export const runtime = "nodejs";
export const maxDuration = 120;

interface GenerateRequest {
  keyword: string;
  intent: string;
  audience: string;
  tone: string;
  geoIndia: boolean;
}

function sseEvent(stage: number, status: string, data: unknown, ms: number): string {
  return `data: ${JSON.stringify({ stage, status, data, ms })}\n\n`;
}

function parseJSON(text: string): Record<string, unknown> {
  // Strip markdown code fences if present
  const cleaned = text.replace(/```json?\s*/g, "").replace(/```\s*/g, "").trim();
  return JSON.parse(cleaned);
}

export async function POST(request: Request) {
  const body: GenerateRequest = await request.json();
  const { keyword, audience, tone } = body;

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        // === STAGE 1: Intent Clustering ===
        controller.enqueue(encoder.encode(sseEvent(1, "loading", null, 0)));
        const s1Start = Date.now();
        const s1Raw = await callClaude(intentClusteringPrompt(keyword), 1000);
        const s1Data = parseJSON(s1Raw);
        const s1Ms = Date.now() - s1Start;
        controller.enqueue(encoder.encode(sseEvent(1, "done", s1Data, s1Ms)));

        // === STAGE 2: SERP Gap Analysis ===
        controller.enqueue(encoder.encode(sseEvent(2, "loading", null, 0)));
        const s2Start = Date.now();
        const s2Raw = await callClaude(serpGapPrompt(keyword, JSON.stringify(s1Data)), 1000);
        const s2Data = parseJSON(s2Raw);
        const s2Ms = Date.now() - s2Start;
        controller.enqueue(encoder.encode(sseEvent(2, "done", s2Data, s2Ms)));

        // === STAGE 3: Prompt Construction ===
        controller.enqueue(encoder.encode(sseEvent(3, "loading", null, 0)));
        const s3Start = Date.now();
        const lsiKeywords = Array.isArray(s1Data.lsi_keywords)
          ? (s1Data.lsi_keywords as string[]).join(", ")
          : String(s1Data.lsi_keywords);
        const missingAngles = Array.isArray(s2Data.missing_angles)
          ? (s2Data.missing_angles as string[]).join(", ")
          : String(s2Data.missing_angles);
        const snippetTarget = String(s2Data.featured_snippet_target || "");

        const s3Raw = await callClaude(
          promptConstructionPrompt(keyword, lsiKeywords, missingAngles, snippetTarget, tone, audience),
          1000
        );
        const s3Ms = Date.now() - s3Start;
        controller.enqueue(
          encoder.encode(sseEvent(3, "done", { prompt_length: s3Raw.length }, s3Ms))
        );

        // === STAGE 4: Blog Generation ===
        controller.enqueue(encoder.encode(sseEvent(4, "loading", null, 0)));
        const s4Start = Date.now();
        const blogContent = await callClaude(blogGenerationPrompt(s3Raw), 4000);
        const s4Ms = Date.now() - s4Start;
        controller.enqueue(
          encoder.encode(sseEvent(4, "done", { blog: blogContent }, s4Ms))
        );

        // === STAGE 5: SEO Validation ===
        controller.enqueue(encoder.encode(sseEvent(5, "loading", null, 0)));
        const s5Start = Date.now();
        const s5Raw = await callClaude(seoValidationPrompt(blogContent, keyword), 1000);
        const s5Data = parseJSON(s5Raw);
        const s5Ms = Date.now() - s5Start;
        controller.enqueue(encoder.encode(sseEvent(5, "done", s5Data, s5Ms)));

        // Final done event
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ stage: 0, status: "complete", data: null, ms: 0 })}\n\n`)
        );
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ stage: -1, status: "error", data: { error: errMsg }, ms: 0 })}\n\n`)
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
