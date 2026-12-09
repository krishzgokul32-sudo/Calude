// FDE Path Academy - AI tutor / mentor proxy.
// Works with Hugging Face Inference Providers, OpenAI (or any OpenAI-compatible service), Google Gemini or Anthropic Claude.
// The API key stays on the server. Only signed-in learners can call it (verify_jwt = true).
//
// Secrets (Supabase > Edge Functions > Secrets) - add ONE key:
//   HF_TOKEN  or  OPENAI_API_KEY  or  GEMINI_API_KEY  or  ANTHROPIC_API_KEY
// Optional:
//   AI_PROVIDER   huggingface | openai | gemini | anthropic   (only needed if you add more than one key)
//   OPENAI_BASE_URL  any OpenAI-compatible service (Groq, OpenRouter, Together...) used with OPENAI_API_KEY
//   MENTOR_MODEL  any model name your provider offers, to override the default below
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const DEFAULT_MODEL: Record<string, string> = {
  anthropic: "claude-sonnet-5-5",
  openai: "gpt-6.2-sol",
  gemini: "gemini-3.8-flash",
  huggingface: "deepseek-ai/DeepSeek-V4.1-Flash",
};
const KEY_NAME: Record<string, string> = {
  anthropic: "ANTHROPIC_API_KEY",
  openai: "OPENAI_API_KEY",
  gemini: "GEMINI_API_KEY",
  huggingface: "HF_TOKEN",
};

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

type Msg = { role: "user" | "assistant"; content: string };
class Upstream extends Error {
  status: number;
  constructor(status: number, msg: string) { super(msg); this.status = status; }
}

function pickProvider(): { provider: string; key: string } {
  const forced = (Deno.env.get("AI_PROVIDER") ?? "").toLowerCase().trim();
  const order = forced ? [forced] : ["anthropic", "openai", "gemini", "huggingface"];
  for (const p of order) {
    const key = KEY_NAME[p] && Deno.env.get(KEY_NAME[p]);
    if (key) return { provider: p, key };
  }
  throw new Upstream(500, forced
    ? `AI_PROVIDER is "${forced}" but ${KEY_NAME[forced] ?? "its key"} is not set`
    : "No AI key set. Add HF_TOKEN, OPENAI_API_KEY, GEMINI_API_KEY or ANTHROPIC_API_KEY as a secret.");
}

async function call(url: string, init: RequestInit) {
  const r = await fetch(url, init);
  const data = await r.json().catch(() => ({}));
  if (r.status === 429) throw new Upstream(429, "rate_limited");
  if (!r.ok) throw new Upstream(502, data?.error?.message ?? `provider error ${r.status}`);
  return data;
}

async function anthropic(key: string, model: string, msgs: Msg[], system: string | undefined, maxTokens: number) {
  const d = await call("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model, max_tokens: maxTokens, system, messages: msgs }),
  });
  return (d.content ?? []).filter((b: { type: string }) => b.type === "text").map((b: { text: string }) => b.text).join("");
}

async function openai(key: string, model: string, msgs: Msg[], system: string | undefined, maxTokens: number, json: boolean, hf = false) {
  const messages = system ? [{ role: "system", content: system }, ...msgs] : msgs;
  const base = hf ? "https://router.huggingface.co/v1" : (Deno.env.get("OPENAI_BASE_URL") ?? "https://api.openai.com/v1").replace(/\/$/, "");
  const d = await call(`${base}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      model,
      messages,
      ...(hf ? { max_tokens: maxTokens } : { max_completion_tokens: maxTokens }),
      ...(json && !hf ? { response_format: { type: "json_object" } } : {}),
    }),
  });
  return d.choices?.[0]?.message?.content ?? "";
}

async function gemini(key: string, model: string, msgs: Msg[], system: string | undefined, maxTokens: number, json: boolean) {
  const d = await call(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "content-type": "application/json" },
    body: JSON.stringify({
      contents: msgs.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
      ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}),
      generationConfig: { maxOutputTokens: maxTokens, ...(json ? { responseMimeType: "application/json" } : {}) },
    }),
  });
  return (d.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("");
}

function parseJson(text: string): unknown {
  const t = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  try { return JSON.parse(t); } catch { /* fall through */ }
  const starts = ["{", "["].map((c) => t.indexOf(c)).filter((i) => i >= 0);
  const a = Math.min(...starts);
  const b = Math.max(t.lastIndexOf("}"), t.lastIndexOf("]"));
  if (starts.length && b > a) return JSON.parse(t.slice(a, b + 1));
  throw new Error("The model did not return JSON");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "POST only" }, 405);
  try {
    const { messages, mode, tier } = await req.json();
    if (!Array.isArray(messages) || messages.length === 0) return reply({ error: "messages required" }, 400);
    const msgs: Msg[] = messages.slice(-12).map((m: { role?: string; content?: unknown }) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: String(m.content ?? "").slice(0, 24000),
    }));
    const json = mode === "json";
    const system = json ? "Reply with one valid JSON value only. No markdown fences and no text outside the JSON." : undefined;
    const maxTokens = json ? (tier === "complex" ? 12000 : 2000) : 1200;

    const { provider, key } = pickProvider();
    const model = Deno.env.get("MENTOR_MODEL") || DEFAULT_MODEL[provider];
    const text =
      provider === "openai" ? await openai(key, model, msgs, system, maxTokens, json) :
      provider === "huggingface" ? await openai(key, model, msgs, system, maxTokens, json, true) :
      provider === "gemini" ? await gemini(key, model, msgs, system, maxTokens, json) :
      await anthropic(key, model, msgs, system, maxTokens);

    return json ? reply({ json: parseJson(text), provider }) : reply({ text, provider });
  } catch (e) {
    if (e instanceof Upstream) return reply({ error: e.message }, e.status);
    return reply({ error: String(e) }, 500);
  }
});
