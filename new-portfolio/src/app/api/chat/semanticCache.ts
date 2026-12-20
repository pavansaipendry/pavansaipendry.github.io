import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";

/*
 * Semantic answer cache for Ask Pavan.
 *
 * Any visitor question (first message or follow-up) is looked up by meaning in
 * Upstash Vector (free tier; the index embeds the text itself, so there is no
 * separate embedding key). A close enough match in the same conversation context
 * is served without calling the model. Without the Upstash env vars it falls back
 * to an exact-wording cache in memory, per server instance.
 *
 * Safety rails, each one cheap:
 *  - Context: follow-ups only match follow-ups in the same conversation path.
 *    The path is a chain of cache entry ids that the server signs (HMAC over the
 *    exact history it produced), so a client can't fake a path to plant answers.
 *  - Guard words: names, numbers, "why/when/who"-type words, unknown words and
 *    negation must be identical, so "how does gpuops work" never matches
 *    "how does coalmine work" however close the embeddings are.
 *  - Word overlap: at least half of the topic words must be shared, so
 *    "how does it scale" never matches "how does it work".
 *  - Threshold: Upstash's 0..1 score (cosine mapped to (1+cos)/2), default 0.93.
 *  - Version: every key lives in a namespace named after a hash of the prompt
 *    (knowledge included) and model, so editing the knowledge starts fresh, and
 *    old namespaces are deleted.
 *  - TTL: entries expire after 7 days.
 *  - Privacy: questions with an email address, phone number or link are never cached.
 */

const TTL_MS = 7 * 24 * 60 * 60 * 1000;
const STORE_TIMEOUT_MS = 900;
const MAX_CHAIN = 8;
const MEMORY_MAX = 500;
export const MIN_SCORE = Number(process.env.CHAT_CACHE_MIN_SCORE) || 0.93;
const MIN_OVERLAP = 0.5;

const VEC_URL = (process.env.UPSTASH_VECTOR_REST_URL || "").replace(/\/+$/, "");
const VEC_TOKEN = process.env.UPSTASH_VECTOR_REST_TOKEN || "";
export const VECTOR_ON = Boolean(VEC_URL && VEC_TOKEN);

const SECRET_SOURCE =
  process.env.CHAT_CACHE_SECRET || process.env.DEEPSEEK_API_KEY || process.env.ANTHROPIC_API_KEY || "";
const SECRET = SECRET_SOURCE ? createHash("sha256").update(`askpavan-cache|${SECRET_SOURCE}`).digest() : null;

const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export type ChatTurn = { role: "user" | "assistant"; content: string };

/* ── Words ─────────────────────────────────────────────────────────── */

// Words that carry no topic: question frames, pronouns, filler.
const FILLER = new Set(
  (
    "a an the and or but of on in for to with at by from as into about over than then so " +
    "i im i'm me my mine we our us you your yours u ur he his him she her they their them it its it's " +
    "this that these those there here what whats what's how hows how's is are was were be been being am " +
    "do does did done doing can could would will should shall may might must have has had having " +
    "tell explain describe walk through talk share give show say know let more bit little quick quickly " +
    "briefly brief detail details detailed overview summary summarize please pls thanks thank hey hi hello " +
    "ok okay just really some any also too very much many work works working worked built build building " +
    "make made thing things stuff project projects pavan pavans guy person site portfolio again like " +
    "get got go going use used using does doing up out all one ones"
  ).split(" ")
);
// Words that change what is being asked; never treat them as filler.
const INTENT = new Set(["why", "when", "where", "who", "which", "whom", "whose", "long", "much", "many", "cost", "price"]);
const NEGATION = /\b(not|no|never|none|nothing|without)\b|n't\b/i;

// Lowercase words; hyphenated names split into parts ("nsa-mini" -> nsa, mini).
function tokens(s: string): string[] {
  return (s.toLowerCase().replace(/[\u2018\u2019]/g, "'").match(/[a-z0-9][a-z0-9+#.']*[a-z0-9+#]|[a-z0-9]/g) || []).map(
    (t) => t.replace(/'s$/, "").replace(/\.$/, "")
  );
}
const stem = (t: string) => (t.length > 4 && t.endsWith("s") && !t.endsWith("ss") ? t.slice(0, -1) : t);

export function normalizeQuestion(q: string): string {
  return tokens(q.replace(/-/g, " ")).join(" ");
}

/* ── Per-prompt state ─────────────────────────────────────────────── */

export function createCache(prompt: string, model: string) {
  const version = sha(`${model}\n${prompt}`).slice(0, 16);

  // Names in the prompt (projects, companies, tools): words written with a capital
  // mid-sentence or with a digit, dot or capital inside (BabyJay, LinkedIn, Rust,
  // Next.js, 491K), repo names (github.com/pavansaipendry/gpuops), and the titles
  // of list entries ("1. gpuops (", "- Market Data Service (").
  const promptWords = new Set<string>();
  const names = new Set<string>();
  const addName = (phrase: string) => {
    for (const t of tokens(phrase)) if (!FILLER.has(t)) names.add(stem(t));
  };
  const re = /[A-Za-z0-9][A-Za-z0-9+#.']*[A-Za-z0-9+#]|[A-Za-z0-9]/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(prompt))) {
    const w = m[0];
    for (const t of tokens(w)) promptWords.add(stem(t));
    const before = prompt.slice(Math.max(0, m.index - 2), m.index);
    const midSentence = /[a-z0-9,] $|[a-z0-9,(/\-]$/i.test(before);
    if ((/^[A-Z]/.test(w) && midSentence) || /[0-9.]|[a-z][A-Z]/.test(w)) addName(w);
  }
  for (const r of prompt.matchAll(/github\.com\/pavansaipendry\/([A-Za-z0-9._-]+)/g)) addName(r[1].replace(/[-_]/g, " "));
  for (const r of prompt.matchAll(/^\s*(?:\d+\.|-)\s+([^(:\n]{2,40}?)\s\(/gm)) addName(r[1].replace(/-/g, " "));

  // The words two questions must share exactly before a meaning match counts.
  function guard(question: string): string {
    const out = new Set<string>();
    for (const raw of tokens(question.replace(/-/g, " "))) {
      const t = stem(raw);
      if (INTENT.has(t)) out.add(t);
      else if (FILLER.has(t) || FILLER.has(raw)) continue;
      else if (/\d/.test(t) || names.has(t) || !promptWords.has(t)) out.add(t);
    }
    if (NEGATION.test(question)) out.add("~not");
    return [...out].sort().join(",");
  }

  // Every topic word (everything but filler), for a word-overlap check on top of meaning.
  function contentWords(question: string): string[] {
    const out = new Set<string>();
    for (const raw of tokens(question.replace(/-/g, " "))) {
      const t = stem(raw);
      if (!FILLER.has(t) && !FILLER.has(raw)) out.add(t);
    }
    return [...out].sort();
  }
  function overlap(a: string[], b: string[]): number {
    if (a.length === 0 && b.length === 0) return 1;
    const sb = new Set(b);
    const inter = a.filter((x) => sb.has(x)).length;
    return inter / (a.length + b.length - inter);
  }

  const memory = new Map<string, { id: string; answer: string; expires: number }>();
  let cleaned = false;

  async function vec(path: string, body?: unknown, method = "POST"): Promise<unknown> {
    const res = await fetch(`${VEC_URL}${path}`, {
      method,
      headers: { Authorization: `Bearer ${VEC_TOKEN}`, "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(STORE_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`vector ${res.status}`);
    const data = (await res.json()) as { result?: unknown };
    return data.result ?? null;
  }

  // Drop namespaces left by older prompt versions (only ones this code made).
  function cleanupOldVersions() {
    if (cleaned || !VECTOR_ON) return;
    cleaned = true;
    vec("/list-namespaces", undefined, "GET")
      .then(async (list) => {
        if (!Array.isArray(list)) return;
        for (const ns of list) {
          if (typeof ns === "string" && /^[0-9a-f]{16}$/.test(ns) && ns !== version) {
            await vec(`/delete-namespace/${ns}`, undefined, "DELETE").catch(() => {});
          }
        }
      })
      .catch(() => {});
  }

  const ctxOf = (chain: string[]) => sha(chain.join(",") || "root").slice(0, 16);

  function cacheable(question: string, chain: string[] | null): chain is string[] {
    if (!chain || chain.length >= MAX_CHAIN) return false;
    const q = question.trim();
    if (q.length < 2 || q.length > 300) return false;
    if (/@|https?:\/\/|www\.|\d[\d\s().-]{8,}\d/i.test(q)) return false; // contact details or links
    return true;
  }

  async function lookup(chain: string[], question: string): Promise<{ id: string; answer: string; score: number } | null> {
    const ctx = ctxOf(chain);
    const g = guard(question);
    const exactKey = `${ctx}|${normalizeQuestion(question)}`;
    const mem = memory.get(exactKey);
    if (mem && mem.expires > Date.now()) return { id: mem.id, answer: mem.answer, score: 1 };
    if (!VECTOR_ON) return null;
    cleanupOldVersions();
    try {
      const res = await vec(`/query-data/${version}`, {
        data: normalizeQuestion(question),
        topK: 3,
        includeMetadata: true,
        filter: `ctx = '${ctx}' AND exp > ${Date.now()}`,
      });
      if (!Array.isArray(res)) return null;
      const words = contentWords(question);
      const rows = res as { id: string; score: number; metadata?: { g?: string; w?: string; a?: string } }[];
      for (const r of rows) {
        if (
          r.score >= MIN_SCORE &&
          r.metadata?.g === g &&
          overlap(words, r.metadata.w ? r.metadata.w.split(",") : []) >= MIN_OVERLAP &&
          typeof r.metadata.a === "string" &&
          r.metadata.a
        ) {
          return { id: r.id, answer: r.metadata.a, score: r.score };
        }
      }
      // Scores only (no text), to tune the threshold from the Vercel logs.
      const same = rows.filter((r) => r.metadata?.g === g)[0];
      console.log(
        JSON.stringify({
          chat: "cache_miss",
          best: rows[0] ? Number(rows[0].score.toFixed(3)) : null,
          best_same_words: same ? Number(same.score.toFixed(3)) : null,
        })
      );
    } catch {
      // Store slow or down: just ask the model.
    }
    return null;
  }

  async function store(chain: string[], question: string, answer: string): Promise<string> {
    const id = randomUUID().replace(/-/g, "").slice(0, 20);
    const ctx = ctxOf(chain);
    const expires = Date.now() + TTL_MS;
    if (memory.size >= MEMORY_MAX) {
      const oldest = memory.keys().next().value;
      if (oldest !== undefined) memory.delete(oldest);
    }
    memory.set(`${ctx}|${normalizeQuestion(question)}`, { id, answer, expires });
    if (VECTOR_ON) {
      try {
        await vec(`/upsert-data/${version}`, {
          id,
          data: normalizeQuestion(question),
          metadata: { ctx, g: guard(question), w: contentWords(question).join(","), a: answer, exp: expires },
        });
      } catch {
        // Not fatal: the visitor already has the answer.
      }
    }
    return id;
  }

  /* ── Signed conversation path ───────────────────────────────────── */

  const histHash = (turns: ChatTurn[]) =>
    sha(turns.map((t) => `${t.role}\u0000${t.content.trim()}`).join("\u0001"));

  function sign(chain: string[], turns: ChatTurn[]): string | null {
    if (!SECRET) return null;
    const body = Buffer.from(chain.join(",")).toString("base64url");
    const mac = createHmac("sha256", SECRET).update(`${version}|${body}|${histHash(turns)}`).digest("base64url");
    return `${body}.${mac}`;
  }

  // Returns the chain for this history, or null when it can't be trusted.
  function verify(token: unknown, turns: ChatTurn[]): string[] | null {
    if (turns.length === 0) return [];
    if (!SECRET || typeof token !== "string" || token.length > 600) return null;
    const [body, mac] = token.split(".");
    if (!body || !mac) return null;
    const want = createHmac("sha256", SECRET).update(`${version}|${body}|${histHash(turns)}`).digest();
    const got = Buffer.from(mac, "base64url");
    if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
    const chainStr = Buffer.from(body, "base64url").toString();
    return chainStr ? chainStr.split(",") : [];
  }

  return { version, guard, contentWords, cacheable, lookup, store, sign, verify };
}
