"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Hud } from "./Hud";
import { PixelArrow } from "./Btn";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const STARTERS = [
  "walk me through babyjay",
  "what would you build with unlimited resources?",
  "what's your most underrated project?",
  "discuss opportunities",
];

function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*.*?\*\*)/g).map((p, i) =>
        p.startsWith("**") && p.endsWith("**") ? <strong key={i}>{p.slice(2, -2)}</strong> : <span key={i}>{p}</span>
      )}
    </>
  );
}

function RenderMarkdown({ text }: { text: string }) {
  // blank lines split paragraphs; "- " lines stay as a list (only used when a visitor asks for one)
  const paras = text.replace(/\r/g, "").split(/\n{2,}/).filter((p) => p.trim() !== "");
  return (
    <>
      {paras.map((para, pi) => {
        const lines = para.split("\n");
        if (lines.every((l) => /^\s*[-•] /.test(l))) {
          return (
            <ul key={pi}>
              {lines.map((l, li) => (
                <li key={li}>
                  <Inline text={l.replace(/^\s*[-•] /, "")} />
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={pi}>
            {lines.map((l, li) => (
              <span key={li}>
                {li > 0 ? <br /> : null}
                <Inline text={l} />
              </span>
            ))}
          </p>
        );
      })}
    </>
  );
}

/** The portfolio's AI chat (same /api/chat backend), dressed as a UDITO window. */
export function LiveChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  // Signed note from the server that lets follow-ups reuse cached answers.
  const cacheToken = useRef<string | null>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading]);

  // Keep the text box ready for the next message. On a mouse/trackpad device it
  // always takes focus back; on a touch-first phone it only keeps focus it already had, so the
  // keyboard never pops up over a reply on its own.
  const focusInput = useCallback(() => {
    const el = inputRef.current;
    if (!el) return;
    const touchFirst = window.matchMedia?.("(pointer: coarse)").matches;
    if (!touchFirst || document.activeElement === el) el.focus({ preventScroll: true });
  }, []);

  // Give focus back when a reply finishes (not on page load, so the page's own
  // keyboard scrolling keeps working until someone uses the chat).
  const wasLoading = useRef(false);
  useEffect(() => {
    if (wasLoading.current && !loading) focusInput();
    wasLoading.current = loading;
  }, [loading, focusInput]);

  const setLast = (content: string, append = false) =>
    setMessages((prev) => {
      const updated = [...prev];
      const last = updated[updated.length - 1];
      updated[updated.length - 1] = { ...last, content: append ? last.content + content : content };
      return updated;
    });

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;
      const history = [...messages];
      setMessages((prev) => [...prev, { role: "user", content: trimmed }, { role: "assistant", content: "" }]);
      setInput("");
      setLoading(true);
      const token = cacheToken.current;
      cacheToken.current = null;
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: trimmed, history, cacheToken: token }),
        });
        if (!res.ok || !res.body) {
          const body = await res.json().catch(() => null);
          setLast(res.status === 429 && body?.error ? body.error : "Something went wrong. Try again!");
          return;
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const chunks = buffer.split("\n\n");
          buffer = chunks.pop() || "";
          for (const chunk of chunks) {
            const cleaned = chunk.replace(/^data: /, "");
            if (cleaned === "[DONE]") break;
            try {
              const parsed = JSON.parse(cleaned);
              if (parsed.error) {
                setLast("Something went wrong.");
                return;
              }
              if (parsed.text) setLast(parsed.text, true);
              if (typeof parsed.cache === "string") cacheToken.current = parsed.cache;
            } catch {
              /* partial line */
            }
          }
        }
      } catch {
        setLast("Couldn't connect. Try again!");
      } finally {
        setLoading(false);
      }
    },
    [loading, messages]
  );

  return (
    <Hud title="Ask Pavan · Live" className="chat">
      <div className="msgs" ref={scrollRef} data-lenis-prevent aria-live="polite">
        {messages.length === 0 ? (
          <>
            <p className="intro">
              Hey, I&apos;m Pavan. This is a live AI chat trained on my experience. Ask me anything, or try one of these:
            </p>
            <div className="starters">
              {STARTERS.map((s) => (
                <button key={s} type="button" onClick={() => { send(s); focusInput(); }}>
                  {s}
                </button>
              ))}
            </div>
          </>
        ) : (
          messages.map((m, i) => (
            <div key={i} className={`msg ${m.role === "user" ? "me" : "them"}`}>
              <div className="bubble">
                {m.content ? <RenderMarkdown text={m.content} /> : null}
                {loading && i === messages.length - 1 && m.role === "assistant" ? <span className="caret" /> : null}
              </div>
            </div>
          ))
        )}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
          focusInput();
        }}
      >
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask me anything..."
          aria-label="Your message"
          autoComplete="off"
        />
        <button type="submit" className="btn small" disabled={loading || !input.trim()} aria-label="Send">
          Send
          <PixelArrow />
        </button>
      </form>
    </Hud>
  );
}
