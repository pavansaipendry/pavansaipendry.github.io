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
  const lines = text.split("\n");
  return (
    <span>
      {lines.map((line, li) => {
        if (line.startsWith("- ") || line.startsWith("• ")) {
          return (
            <span key={li} style={{ display: "flex", gap: 8, marginTop: 4 }}>
              <span aria-hidden="true">▪</span>
              <span>
                <Inline text={line.slice(2)} />
              </span>
            </span>
          );
        }
        return (
          <span key={li}>
            {li > 0 && line === "" ? <br /> : null}
            <Inline text={line} />
            {li < lines.length - 1 && line !== "" ? " " : null}
          </span>
        );
      })}
    </span>
  );
}

/** The portfolio's AI chat (same /api/chat backend), dressed as a UDITO window. */
export function LiveChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading]);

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
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: trimmed, history }),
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
                <button key={s} type="button" onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          </>
        ) : (
          messages.map((m, i) => (
            <div key={i} className="msg">
              <span className={`who ${m.role === "user" ? "you" : "them"}`}>{m.role === "user" ? "You" : "Pavan"}</span>
              <span>
                {m.content ? <RenderMarkdown text={m.content} /> : null}
                {loading && i === messages.length - 1 && m.role === "assistant" ? <span className="caret" /> : null}
              </span>
            </div>
          ))
        )}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask me anything..."
          aria-label="Your message"
          disabled={loading}
        />
        <button type="submit" className="btn small" disabled={loading || !input.trim()} aria-label="Send">
          Send
          <PixelArrow />
        </button>
      </form>
    </Hud>
  );
}
