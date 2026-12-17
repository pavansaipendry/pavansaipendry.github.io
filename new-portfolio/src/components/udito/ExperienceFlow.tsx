"use client";

import { useEffect, useRef, useState } from "react";
import { experiences } from "@/lib/data";
import { flowLines } from "./fx";

type Pt = [number, number];

// Rounded orthogonal polyline through the given corner points.
function rounded(pts: Pt[], r = 24): string {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1];
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    const rad = Math.min(r, Math.hypot(x - px, y - py) / 2, Math.hypot(nx - x, ny - y) / 2);
    const ax = x - Math.sign(x - px) * rad;
    const ay = y - Math.sign(y - py) * rad;
    const bx = x + Math.sign(nx - x) * rad;
    const by = y + Math.sign(ny - y) * rad;
    d += ` L ${ax} ${ay} Q ${x} ${y} ${bx} ${by}`;
  }
  const last = pts[pts.length - 1];
  return d + ` L ${last[0]} ${last[1]}`;
}

// Build a staircase that enters from the right, drops beside each card
// (to its left, where the marker sits) and crosses only in the gaps between cards.
function buildPaths(section: HTMLElement): { d1: string; d2: string; w: number; h: number } | null {
  const wrap = section.querySelector<HTMLElement>(".wrap");
  const cards = Array.from(section.querySelectorAll<HTMLElement>(".uc"));
  if (!wrap || !cards.length) return null;
  const w = section.clientWidth;
  const h = section.clientHeight;
  const boxes = cards.map((c) => ({
    x: wrap.offsetLeft + c.offsetLeft,
    y: wrap.offsetTop + c.offsetTop,
    b: wrap.offsetTop + c.offsetTop + c.offsetHeight,
  }));
  const make = (off: number): string => {
    const gx = (i: number) => boxes[i].x - 26 + 3 - off; // marker centre, shifted per line
    const pts: Pt[] = [];
    const firstGap = boxes[0].y - Math.min(110, boxes[0].y * 0.5);
    pts.push([w + 20, firstGap - off], [gx(0), firstGap - off]);
    for (let i = 0; i < boxes.length - 1; i++) {
      const mid = (boxes[i].b + boxes[i + 1].y) / 2 - off;
      pts.push([gx(i), mid], [gx(i + 1), mid]);
    }
    const tail = Math.min(h - 30, boxes[boxes.length - 1].b + 90) - off;
    pts.push([gx(boxes.length - 1), tail], [-20, tail]);
    return rounded(pts);
  };
  return { d1: make(0), d2: make(18), w, h };
}

export function ExperienceFlow() {
  const sec = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [geo, setGeo] = useState<{ d1: string; d2: string; w: number; h: number } | null>(null);

  useEffect(() => {
    const el = sec.current;
    if (!el) return;
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const g = buildPaths(el);
        setGeo((prev) => (prev && g && prev.d1 === g.d1 && prev.d2 === g.d2 ? prev : g));
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!svg.current || !geo) return;
    return flowLines(
      svg.current,
      (r) => Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / Math.max(1, r.height - innerHeight * 0.3))),
      { fromStart: true }
    );
  }, [geo]);

  return (
    <section id="experience" ref={sec}>
      {geo ? (
        <svg
          ref={svg}
          className="uc-lines fit"
          viewBox={`0 0 ${geo.w} ${geo.h}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <g>
            <path className="l2" d={geo.d2} />
            <path className="l1" d={geo.d1} />
            <path className="d2" d={geo.d2} />
            <path className="d1" d={geo.d1} />
          </g>
        </svg>
      ) : null}
      <div className="wrap">
        <div className="sec-head">
          <span className="mono tag" data-r>
            Experience
          </span>
          <h2 data-r style={{ ["--d" as string]: ".08s", maxWidth: "10em" }}>
            Where I&apos;ve shipped
          </h2>
        </div>
        <div className="uc-flow">
          {experiences.map((e) => (
            <article key={e.title + e.org} className="uc" data-r>
              <span className="when mono">{e.date}</span>
              <h3>{e.title}</h3>
              <div className="org mono">
                {e.org}
                {"liveUrl" in e && e.liveUrl ? (
                  <>
                    {" · "}
                    <a href={e.liveUrl} target="_blank" rel="noopener noreferrer">
                      BabyJay ↗
                    </a>
                  </>
                ) : null}
                {"githubUrl" in e && e.githubUrl ? (
                  <>
                    {" · "}
                    <a href={e.githubUrl} target="_blank" rel="noopener noreferrer">
                      Code ↗
                    </a>
                  </>
                ) : null}
              </div>
              <p>{e.description}</p>
              <div className="stack mono">{e.tags.join(" · ")}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
