import Groq from "groq-sdk";

let groq: Groq | null = null;

function getClient(): Groq {
  if (!groq) {
    groq = new Groq({
      apiKey: process.env.GROQ_API_KEY || "",
    });
  }
  return groq;
}

export const MODEL = "llama-3.3-70b-versatile";

export async function callClaude(
  prompt: string,
  maxTokens: number = 1000
): Promise<string> {
  const response = await getClient().chat.completions.create({
    model: MODEL,
    max_tokens: maxTokens,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7,
  });

  const text = response.choices[0]?.message?.content;
  if (!text) {
    throw new Error("Empty response from Groq");
  }

  return text;
}
