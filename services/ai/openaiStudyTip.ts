import { OPENAI_API_KEY } from "../../constants/env";

type ChatResponse = {
  choices?: Array<{ message?: { content?: string } }>;
  error?: { message?: string };
};

/**
 * One short study tip for a course (bonus / demo). Requires client-side API key — not for production.
 */
export async function fetchCourseStudyTip(courseTitle: string, courseDescription: string): Promise<string> {
  if (!OPENAI_API_KEY) {
    throw new Error("Missing OpenAI API key");
  }

  const body = {
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system" as const,
        content:
          "You are a concise learning coach. Give one practical study tip (max 3 sentences, no markdown).",
      },
      {
        role: "user" as const,
        content: `Course: ${courseTitle}\nSummary: ${courseDescription.slice(0, 800)}`,
      },
    ],
    max_tokens: 200,
    temperature: 0.7,
  };

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  const data = (await res.json()) as ChatResponse;

  if (!res.ok) {
    throw new Error(data.error?.message ?? `OpenAI error ${res.status}`);
  }

  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("Empty model response");
  return text;
}
