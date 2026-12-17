"use client";

import { useEffect, useRef } from "react";
import { projects } from "@/lib/data";
import { Part } from "./Parts";
import { Btn } from "./Btn";

/* Which line-art motif each project gets. */
const MOTIF: Record<string, number> = {
  "NSA-mini": 0,
  "mini-vLLM": 1,
  "Reasoning SLM": 2,
  "AI City": 5,
  PiqJob: 2,
  AttentionFM: 3,
  "Highway RL Agent": 4,
  FinDocAgent: 5,
  "Market Data Service": 3,
  QuickDrop: 1,
};

/** Sticky horizontal rail: cards ride in from the right and grow as they cross. */
export function WorkRail() {
  const track = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ptrack = track.current;
    const prail = rail.current;
    if (!ptrack || !prail) return;
    const railOK = () =>
      matchMedia("(min-width: 721px)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    let travel = 0;
    let startX = 0;
    let cards: { el: HTMLElement; mid: number }[] = [];

    function measure() {
      if (!railOK()) {
        ptrack!.style.height = "";
        prail!.style.transform = "";
        prail!.querySelectorAll<HTMLElement>(".pcard").forEach((el) => (el.style.transform = ""));
        cards = [];
        return;
      }
      // First card lines up with the section heading, so the pinned frame is full from the start.
      const pad = Math.min(56, Math.max(20, innerWidth * 0.034));
      startX = Math.max(0, (innerWidth - 1480) / 2) + pad;
      travel = Math.max(0, startX - (innerWidth - prail!.scrollWidth));
      ptrack!.style.height = `${innerHeight + travel}px`;
      cards = Array.from(prail!.children as HTMLCollectionOf<HTMLElement>).map((el) => ({
        el,
        mid: el.offsetLeft + el.offsetWidth / 2,
      }));
    }
    let queued = false;
    function apply() {
      queued = false;
      if (!railOK()) return;
      const r = ptrack!.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight)));
      const tx = startX - p * travel;
      prail!.style.transform = `translate3d(${tx}px,0,0)`;
      const vw = innerWidth;
      for (const c of cards) {
        const t = Math.max(0, Math.min(1, (vw - (tx + c.mid)) / (vw * 0.88)));
        c.el.style.transform = `translateY(var(--dy, 0px)) scale(${(0.8 + 0.2 * t).toFixed(4)})`;
      }
    }
    const on = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(apply);
      }
    };
    let rsz: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(rsz);
      rsz = setTimeout(() => {
        measure();
        apply();
      }, 150);
    };
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", onResize);
    measure();
    apply();
    // fonts change card widths a little after first paint
    document.fonts?.ready.then(() => {
      measure();
      apply();
    });
    return () => {
      clearTimeout(rsz);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section id="work">
      <div className="wrap">
        <div className="sec-head split">
          <div>
            <span className="mono tag" data-r>
              Work
            </span>
            <h2 data-r style={{ ["--d" as string]: ".08s", marginTop: 26 }}>
              Ten more things I&apos;ve shipped
            </h2>
          </div>
          <p className="body-copy" data-r style={{ ["--d" as string]: ".14s" }}>
            Inference engines, models trained from zero, agents and the services around them. Keep scrolling and they
            ride past one by one.
          </p>
        </div>
      </div>
      <div className="prail-track" ref={track}>
        <div className="prail-sticky">
          <div className="prail" ref={rail}>
            {projects.map((p) => (
              <article key={p.title} className="pcard">
                <div className="ptop">
                  <span className="ptag">{p.date}</span>
                  {p.ongoing ? <span className="pnum active">In progress</span> : <span className="pnum">{p.number}</span>}
                </div>
                <Part i={MOTIF[p.title] ?? Number(p.number)} />
                <div className="pbd">
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <div className="pstack">{p.tags.join(" · ")}</div>
                  {("github" in p && p.github) || ("live" in p && p.live) ? (
                    <div className="plinks">
                      {"live" in p && p.live ? (
                        <a href={p.live} target="_blank" rel="noopener noreferrer">
                          Live ↗
                        </a>
                      ) : null}
                      {"github" in p && p.github ? (
                        <a href={p.github} target="_blank" rel="noopener noreferrer">
                          Code ↗
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </article>
            ))}
            <article className="pcard fill">
              <div className="ptop">
                <span className="ptag">Résumé</span>
              </div>
              <Part i={1} />
              <div className="pbd">
                <h3>The whole story on one page</h3>
                <p style={{ marginBottom: 18 }}>Two versions: software and ML, or generative AI.</p>
                <div className="on-white" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Btn small label="SWE + ML" href="/resume/Pavan_Pendry_Resume.pdf" external down />
                  <Btn small ghost label="Gen AI" href="/resume/Pavan_Pendry_GenAI_Resume.pdf" external down />
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
