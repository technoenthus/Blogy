export function intentClusteringPrompt(keyword: string): string {
  return `You are an SEO strategist. Given the keyword: "${keyword}"
Cluster it into:
1. Primary intent: [Informational/Commercial/Navigational]
2. 5 semantically related LSI keywords
3. 3 long-tail variations
4. Search volume tier: [High/Medium/Low]
5. Buyer journey stage: [Awareness/Consideration/Decision]
Return ONLY valid JSON. No explanation.
{
  "primary_intent": "",
  "lsi_keywords": [],
  "longtail_variations": [],
  "volume_tier": "",
  "journey_stage": ""
}`;
}

export function serpGapPrompt(
  keyword: string,
  stage1Output: string
): string {
  return `You are an SEO content strategist. Keyword: "${keyword}"
Intent data: ${stage1Output}

Identify what the top-ranking pages likely MISS about this topic.
Return ONLY valid JSON:
{
  "missing_angles": [],
  "unique_hooks": [],
  "featured_snippet_target": "",
  "competitor_weaknesses": []
}`;
}

export function promptConstructionPrompt(
  keyword: string,
  lsiKeywords: string,
  missingAngles: string,
  featuredSnippetTarget: string,
  tone: string,
  audience: string
): string {
  return `You are a prompt engineer specializing in SEO content.
Keyword: "${keyword}"
LSI keywords: ${lsiKeywords}
Gaps to fill: ${missingAngles}
Snippet target: ${featuredSnippetTarget}
Tone: ${tone}
Audience: ${audience}
GEO: India

Build a detailed blog writing prompt that instructs an AI to write:
- A blog of 1200-1500 words
- H1 matching the primary keyword exactly
- H2s covering LSI keywords naturally
- A 40-60 word definition block at the top (for featured snippet)
- 3 internal link placeholders marked as [INTERNAL LINK: topic]
- India-specific context (mention INR pricing, Indian market stats, Indian cities where relevant)
- A CTA paragraph in the last section
- Keyword density target: 1.2-1.8%
- Natural sentence variation (mix short punchy + longer explanatory)

Return only the blog writing prompt as plain text.`;
}

export function blogGenerationPrompt(stage3Output: string): string {
  return `${stage3Output}

ADDITIONAL CONSTRAINTS:
- Do NOT use the word "delve", "unleash", "game-changer", "revolutionary"
- Do NOT start sentences with "In conclusion" or "In today's world"
- Use short paragraphs (2-3 sentences max)
- Include at least one data stat per major section
- Write as if you are a senior Indian tech journalist

Write the complete blog now.`;
}

export function seoValidationPrompt(
  blogOutput: string,
  keyword: string
): string {
  return `You are an SEO auditor. Analyze this blog:

${blogOutput}

Keyword: "${keyword}"

Return ONLY valid JSON:
{
  "keyword_density_percent": 0.0,
  "flesch_kincaid_score": 0,
  "snippet_eligibility": "HIGH",
  "ai_detection_risk_percent": 0,
  "geo_optimized": true,
  "internal_link_count": 0,
  "h_tag_score": "PASS",
  "cta_present": true,
  "word_count": 0,
  "seo_overall_score": 0
}`;
}
