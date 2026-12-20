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

/*
 * UDITO's use-case lines, rebuilt around these cards:
 * - two parallel wires, the second offset 18px right and 18px up (UDITO: l2 = l1 + (18, -18)),
 *   with corner radius 24 on the inner wire and 36 on the outer one;
 * - they enter off the right edge above the first card, step down beside each card without
 *   crossing its text, cross over in the gaps, and leave on the left through a 170px fade;
 * - a lane runs down a card's right side while the line arrives from its right, otherwise its left side.
 */
const PAIR = 18;
const R_INNER = 24;
const R_OUTER = 36;
const LANE_RIGHT = 44; // gap between a card's text and a lane on its right
const LANE_LEFT = 74; // gap between a card's left edge and a lane on its left (clears the marker)

function buildPaths(section: HTMLElement): { d1: string; d2: string; w: number; h: number } | null {
  const cards = Array.from(section.querySelectorAll<HTMLElement>(".uc"));
  if (!cards.length) return null;
  const w = section.clientWidth;
  const h = section.clientHeight;
  const sr = section.getBoundingClientRect();
  const boxes = cards.map((c) => {
    const r = c.getBoundingClientRect();
    // right edge of the actual text, not of the block boxes
    const range = document.createRange();
    range.selectNodeContents(c);
    const right = range.getBoundingClientRect().right - sr.left;
    let top = 0;
    for (let el: HTMLElement | null = c; el && el !== section; el = el.offsetParent as HTMLElement | null) top += el.offsetTop;
    return { left: r.left - sr.left, right, top, bottom: top + c.offsetHeight };
  });
  // Like UDITO: while the line arrives from the right of a card, it drops down that card's right side;
  // once it is already left of a card, it drops down the left side instead.
  const lanes: number[] = [];
  let prev = w + 40;
  for (const b of boxes) {
    const lane = prev > b.right + LANE_RIGHT ? Math.min(w - 40, b.right + LANE_RIGHT) : Math.max(24, b.left - LANE_LEFT);
    lanes.push(lane);
    prev = lane;
  }
  const pts: Pt[] = [];
  const entry = boxes[0].top - Math.min(130, boxes[0].top * 0.5);
  pts.push([w + 40, entry], [lanes[0], entry]);
  for (let i = 0; i < boxes.length - 1; i++) {
    const mid = (boxes[i].bottom + boxes[i + 1].top) / 2;
    pts.push([lanes[i], mid], [lanes[i + 1], mid]);
  }
  const tail = Math.min(h - 30, boxes[boxes.length - 1].bottom + 90);
  pts.push([lanes[lanes.length - 1], tail], [40, tail]);
  const outer = pts.map(([x, y], i) => [i === 0 ? x : i === pts.length - 1 ? x : x + PAIR, y - PAIR] as Pt);
  return { d1: rounded(pts, R_INNER), d2: rounded(outer, R_OUTER), w, h };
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
          <defs>
            <linearGradient id="expTailFade" x1="0" y1="0" x2="170" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#000" />
              <stop offset="1" stopColor="#fff" />
            </linearGradient>
            <mask id="expLineMask" maskUnits="userSpaceOnUse" x="-100" y="-100" width={geo.w + 200} height={geo.h + 200}>
              <rect x="-100" y="-100" width={geo.w + 200} height={geo.h + 200} fill="#fff" />
              <rect x="0" y="-100" width="170" height={geo.h + 200} fill="url(#expTailFade)" />
            </mask>
          </defs>
          <g mask="url(#expLineMask)">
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
