"use client";

import { useEffect, useRef, useState } from "react";
import { featured } from "@/lib/data";
import { Btn } from "./Btn";
import { Hud } from "./Hud";
import { prefersReduced } from "./fx";

/* A sample exchange that loops in the HUD. The answer uses real BabyJay numbers. */
const LINES = [
  { who: "them", text: "So how did you make retrieval faster on BabyJay?" },
  { who: "you", text: "Good question, give me a second." },
];
const ANSWER = "I split search into 8 specialized retrievers, so each question only hits the one that knows it. Retrieval got 35x faster.";

export function FeaturedUdito() {
  const [step, setStep] = useState(0);
  const winRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReduced()) {
      const r = requestAnimationFrame(() => setStep(3));
      return () => cancelAnimationFrame(r);
    }
    let t: ReturnType<typeof setTimeout>;
    let on = false;
    let s = 0;
    const tick = () => {
      s = (s + 1) % 5; // 0 blank, 1 them, 2 you, 3 answer, 4 hold
      setStep(Math.min(s, 3));
      t = setTimeout(tick, s === 4 ? 3600 : s === 0 ? 700 : 1500);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) {
        on = true;
        t = setTimeout(tick, 600);
      } else if (!e.isIntersecting && on) {
        on = false;
        clearTimeout(t);
      }
    });
    if (winRef.current) io.observe(winRef.current);
    return () => {
      clearTimeout(t);
      io.disconnect();
    };
  }, []);

  return (
    <section className="on-ink" id="udito" style={{ paddingTop: 96, paddingBottom: 110 }}>
      <div className="wrap">
        <div className="feat-grid">
          <div>
            <span className="mono tag" data-r>
              Featured build · {featured.date}
            </span>
            <div className="feat-title" data-r style={{ ["--d" as string]: ".08s", marginTop: 26 }}>
              <h2>{featured.title}</h2>
            </div>
            <p className="lead" data-r style={{ ["--d" as string]: ".12s", marginTop: 18 }}>
              {featured.kicker}
            </p>
            <p className="body-copy" data-r style={{ ["--d" as string]: ".16s", marginTop: 18 }}>
              {featured.description}
            </p>
            <div className="eyeline" data-r style={{ ["--d" as string]: ".2s" }}>
              {featured.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <div className="feat-actions" data-r style={{ ["--d" as string]: ".24s" }}>
              <Btn label="View on GitHub" href={featured.github} external />
            </div>
          </div>
          <div ref={winRef} data-r style={{ ["--d" as string]: ".12s" }}>
            <Hud title="UDITO · Live">
              <div className="trx" aria-label="Example of a live transcript with a copilot answer">
                <span className="live">
                  <i /> REC
                </span>
                {LINES.map((l, i) => (
                  <div key={i} className={`row${step > i ? " on" : ""}`}>
                    <span className={`who ${l.who}`}>{l.who === "you" ? "You" : "Them"}</span>
                    <span>{l.text}</span>
                  </div>
                ))}
                <div className={`row${step > 2 ? " on" : ""}`}>
                  <div className="ans">
                    <span className="mono">Copilot · say this</span>
                    <p>{ANSWER}</p>
                  </div>
                </div>
              </div>
            </Hud>
          </div>
        </div>
        <div className="cols">
          {featured.stats.map((s, i) => (
            <div key={s.label} data-r style={{ ["--d" as string]: `${0.06 * i}s` }}>
              <b>{s.value}</b>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
