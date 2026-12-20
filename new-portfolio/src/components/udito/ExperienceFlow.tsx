"use client";

import { useEffect, useRef, useState } from "react";
import { experiences } from "@/lib/data";
import { scrollTracer } from "./fx";

type Pt = [number, number];

/*
 * Two parallel wires around the experience cards, in UDITO's line style:
 * - they enter off the right edge above the first card, step down beside each card without crossing
 *   its text (right side while arriving from the right, otherwise left side) and cross in the gaps;
 * - around the last card they wrap the way Pavan sketched it: across its top, down its right side
 *   in a big soft curve, round the bottom and out to the left through a 170px fade;
 * - the second wire is the first one moved 18px right and 18px up, with corners 12px rounder, exactly
 *   as UDITO pairs its wires (l2 = l1 + (18, -18), radius 24 and 36). That makes the two swap sides
 *   and cross at the bends, the woven look of UDITO's lines.
 */
const GAP = 18; // how far the second wire sits right of and above the first
const R_STEP = 24; // corner radius on the staircase, as UDITO (the second wire gets 36)
const R_WRAP = 110; // corner radius around the last card (the second wire gets 122)
const LANE_RIGHT = 44; // gap between a card's text and a lane on its right
const LANE_LEFT = 74; // gap between a card's left edge and a lane on its left (clears the marker)
const WRAP_RIGHT = 84; // gap between the last card's text and the wrap on its right
const WRAP_BELOW = 70; // gap under the last card before the wires turn left

type Corner = { p: Pt; r: number };

const dirOf = (a: Pt, b: Pt): Pt => [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];
// side of travel the second wire sits on: above when heading right, right when heading down, below when heading left
const normalOf = (d: Pt): Pt => [d[1], -d[0]];

/* The centreline offset by `off` (positive = normal side), with each corner's radius adjusted so the
   two wires stay concentric. */
function offsetPath(cs: Corner[], off: number): string {
  const pts: Pt[] = [];
  const rs: number[] = [];
  for (let i = 0; i < cs.length; i++) {
    const p = cs[i].p;
    const din = i > 0 ? dirOf(cs[i - 1].p, p) : dirOf(p, cs[i + 1].p);
    const dout = i < cs.length - 1 ? dirOf(p, cs[i + 1].p) : din;
    const nin = normalOf(din);
    const nout = normalOf(dout);
    const same = nin[0] === nout[0] && nin[1] === nout[1];
    const n: Pt = same ? nin : [nin[0] + nout[0], nin[1] + nout[1]];
    pts.push([p[0] + n[0] * off, p[1] + n[1] * off]);
    // turning toward the offset side puts this wire on the inside of the bend
    const towardNormal = dout[0] * nin[0] + dout[1] * nin[1] > 0;
    rs.push(Math.max(4, cs[i].r + (towardNormal ? -off : off)));
  }
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1];
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    const rad = Math.min(rs[i], Math.hypot(x - px, y - py) / 2, Math.hypot(nx - x, ny - y) / 2);
    const ax = x - Math.sign(x - px) * rad;
    const ay = y - Math.sign(y - py) * rad;
    const bx = x + Math.sign(nx - x) * rad;
    const by = y + Math.sign(ny - y) * rad;
    // a cubic with handles at 55% of the radius draws a round quarter circle
    const k = 0.5523;
    d += ` L ${ax} ${ay} C ${ax + (x - ax) * k} ${ay + (y - ay) * k} ${bx + (x - bx) * k} ${by + (y - by) * k} ${bx} ${by}`;
  }
  const last = pts[pts.length - 1];
  return d + ` L ${last[0]} ${last[1]}`;
}

function buildPaths(section: HTMLElement): { d1: string; d2: string; w: number; h: number } | null {
  const cards = Array.from(section.querySelectorAll<HTMLElement>(".uc"));
  if (!cards.length) return null;
  const w = section.clientWidth;
  const h = section.clientHeight;
  const sr = section.getBoundingClientRect();
  const boxes = cards.map((c) => {
    const r = c.getBoundingClientRect();
    // right edge of the actual text, not of the block boxes
    let right = r.left - sr.left;
    const walker = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      if (!t.textContent?.trim()) continue;
      range.selectNodeContents(t);
      for (const rect of Array.from(range.getClientRects())) right = Math.max(right, rect.right - sr.left);
    }
    let top = 0;
    for (let el: HTMLElement | null = c; el && el !== section; el = el.offsetParent as HTMLElement | null) top += el.offsetTop;
    return { left: r.left - sr.left, right, top, bottom: top + c.offsetHeight };
  });

  const n = boxes.length;
  const last = boxes[n - 1];
  const wrapX = last.right + WRAP_RIGHT;
  const wrap = wrapX < w - 40;
  const lanes: number[] = [];
  let prev = w + 40;
  boxes.forEach((b, i) => {
    let lane: number;
    if (i === n - 1 && wrap) lane = wrapX;
    else lane = prev > b.right + LANE_RIGHT ? Math.min(w - 40, b.right + LANE_RIGHT) : Math.max(24, b.left - LANE_LEFT);
    lanes.push(lane);
    prev = lane;
  });

  const cs: Corner[] = [];
  const entry = boxes[0].top - Math.min(130, boxes[0].top * 0.5);
  cs.push({ p: [w + 40, entry], r: 0 }, { p: [lanes[0], entry], r: R_STEP });
  for (let i = 0; i < n - 1; i++) {
    const mid = (boxes[i].bottom + boxes[i + 1].top) / 2;
    const toWrap = i + 1 === n - 1 && wrap;
    cs.push({ p: [lanes[i], mid], r: R_STEP }, { p: [lanes[i + 1], mid], r: toWrap ? R_WRAP : R_STEP });
  }
  const tail = Math.min(h - 40, last.bottom + WRAP_BELOW);
  cs.push({ p: [lanes[n - 1], tail], r: wrap ? R_WRAP : R_STEP }, { p: [-40, tail], r: 0 });
  const moved: Corner[] = cs.map((c, i) => ({
    p: [i === 0 || i === cs.length - 1 ? c.p[0] : c.p[0] + GAP, c.p[1] - GAP] as Pt,
    r: c.r + 12,
  }));
  return { d1: offsetPath(cs, 0), d2: offsetPath(moved, 0), w, h };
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
    return scrollTracer(svg.current);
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
