"use client";

import { useEffect, useRef } from "react";
import { prefersReduced } from "./fx";

/**
 * The UDITO hero network: a slowly rotating wheel of dots, each wired to a
 * nucleus by a bowed line that carries a travelling light. Labels ride the
 * ring and fade out and back in, one by one, in a fresh order each cycle.
 * Nearby lines scatter away from the cursor.
 */
const N = 140;
const LABELS = [
  { text: "RETRIEVING", i: 8 },
  { text: "REASONING", i: 36 },
  { text: "TRAINING", i: 64 },
  { text: "SERVING", i: 92 },
  { text: "SHIPPING", i: 120 },
];
const HOLD = 3.5;
const SWEEP = 1;
const GAP = 0.5;
const CYCLE = HOLD + SWEEP + GAP + SWEEP;
const SLOT = SWEEP / LABELS.length;
const PULSE = 7.5;

type Arc = { a: number; bow: number; w: number; ph: number; ox: number; oy: number };

function shuffleRank(seed0: number) {
  let sd = seed0;
  const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const idx = LABELS.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rr() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const rank: number[] = [];
  idx.forEach((v, r) => {
    rank[v] = r;
  });
  return rank;
}

const qbez = (u: number, p0: number, p1: number, p2: number) => {
  const v = 1 - u;
  return v * v * p0 + 2 * v * u * p1 + u * u * p2;
};

export function HeroNet({ hostSelector }: { hostSelector: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const reduced = prefersReduced();
    let W = 0;
    let H = 0;
    let raf = 0;
    let visible = true;

    let seed = 9;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const arcs: Arc[] = [];
    for (let i = 0; i < N; i++) {
      arcs.push({ a: i, bow: (0.35 + rnd() * 0.85) * (rnd() < 0.72 ? 1 : -1), w: 0.35 + rnd() * 0.95, ph: rnd() * Math.PI * 2, ox: 0, oy: 0 });
    }

    let lastCyc = -1;
    let outRank = LABELS.map((_, i) => i);
    let inRank = outRank.slice();

    let mx: number | null = null;
    let my: number | null = null;
    const host = document.querySelector<HTMLElement>(hostSelector);
    const onMove = (e: MouseEvent) => {
      const r = cv.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    };
    const onLeave = () => {
      mx = my = null;
    };
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (host && finePointer) {
      host.addEventListener("mousemove", onMove);
      host.addEventListener("mouseleave", onLeave);
    }

    function size() {
      const r = cv!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(2, Math.round(r.width));
      H = Math.max(2, Math.round(r.height));
      cv!.width = W * dpr;
      cv!.height = H * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function frame(ms: number) {
      const c = ctx!;
      const t = ms / 1000;
      c.clearRect(0, 0, W, H);
      const cx = W / 2;
      const cy = H / 2;
      const R = Math.min(W, H) * 0.38;
      const rot = t * 0.07;
      const p = (t % PULSE) / PULSE;

      for (const q of arcs) {
        const ang = (q.a / N) * Math.PI * 2 + rot;
        const x = cx + Math.cos(ang) * R;
        const y = cy + Math.sin(ang) * R;
        const dx = x - cx;
        const dy = y - cy;
        const px0 = (x + cx) / 2 - dy * q.bow * 0.5;
        const py0 = (y + cy) / 2 + dx * q.bow * 0.5;
        let tx = 0;
        let ty = 0;
        if (mx !== null && my !== null) {
          const ddx = px0 - mx;
          const ddy = py0 - my;
          const d = Math.hypot(ddx, ddy) || 1;
          const inf = Math.max(0, 1 - d / 300);
          if (inf > 0) {
            const k = (inf * inf * (105 + 45 * Math.sin(t * 2.3 + q.ph * 4))) / d;
            const sw = (inf * inf * 70 * Math.sin(t * 1.7 + q.ph * 2.6 + (q.bow < 0 ? Math.PI : 0))) / d;
            tx = ddx * k - ddy * sw;
            ty = ddy * k + ddx * sw;
          }
        }
        const e = tx || ty ? 0.22 : 0.05;
        q.ox += (tx - q.ox) * e;
        q.oy += (ty - q.oy) * e;
        const breathe = 0.55 + 0.45 * Math.sin(t * 0.6 + q.ph);
        c.strokeStyle = `rgba(255,255,255,${(0.07 + 0.15 * q.w * breathe).toFixed(3)})`;
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(px0 + q.ox, py0 + q.oy, cx, cy);
        c.stroke();

        // travelling light, bright in the middle, clear at both ends
        const cpx = px0 + q.ox;
        const cpy = py0 + q.oy;
        const hu = 1 - p;
        const a0 = Math.max(0, hu - 0.06);
        const b0 = Math.min(1, hu + 0.06);
        const lg = c.createLinearGradient(qbez(a0, x, cpx, cx), qbez(a0, y, cpy, cy), qbez(b0, x, cpx, cx), qbez(b0, y, cpy, cy));
        const pk = Math.min(0.99, Math.max(0.01, (hu - a0) / (b0 - a0 || 1)));
        lg.addColorStop(0, "rgba(255,255,255,0)");
        lg.addColorStop(pk, `rgba(255,255,255,${(0.45 * q.w).toFixed(3)})`);
        lg.addColorStop(1, "rgba(255,255,255,0)");
        c.strokeStyle = lg;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(qbez(a0, x, cpx, cx), qbez(a0, y, cpy, cy));
        for (let st = 1; st <= 4; st++) {
          const uu = a0 + ((b0 - a0) * st) / 4;
          c.lineTo(qbez(uu, x, cpx, cx), qbez(uu, y, cpy, cy));
        }
        c.stroke();
      }

      // ring dots flare when a light lands
      const flash = t > PULSE ? Math.exp(-(t % PULSE) * 1.6) : 0;
      for (let i = 0; i < N; i++) {
        const ang = (i / N) * Math.PI * 2 + rot;
        const tw = 0.5 + 0.5 * Math.sin(t * 1.2 + i * 1.7);
        c.fillStyle = `rgba(255,255,255,${Math.min(1, 0.4 + 0.55 * tw + 0.35 * flash).toFixed(3)})`;
        c.beginPath();
        c.arc(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R, 1.8, 0, Math.PI * 2);
        c.fill();
      }

      // labels orbit with the wheel
      const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-ud-mono").trim() || "ui-monospace";
      c.font = `bold 10px ${mono}, ui-monospace, monospace`;
      try {
        (c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "1.5px";
      } catch {
        /* older engines */
      }
      const cyc = Math.floor(t / CYCLE);
      if (cyc !== lastCyc) {
        lastCyc = cyc;
        outRank = shuffleRank(cyc * 2 + 11);
        inRank = shuffleRank(cyc * 2 + 101);
      }
      const u = t % CYCLE;
      LABELS.forEach((lb, k) => {
        let a = 1;
        if (u >= HOLD && u < HOLD + SWEEP) a = 1 - Math.min(1, Math.max(0, (u - HOLD - outRank[k] * SLOT) / SLOT));
        else if (u >= HOLD + SWEEP && u < HOLD + SWEEP + GAP) a = 0;
        else if (u >= HOLD + SWEEP + GAP) a = Math.min(1, Math.max(0, (u - HOLD - SWEEP - GAP - inRank[k] * SLOT) / SLOT));
        if (a <= 0) return;
        const ang = (lb.i / N) * Math.PI * 2 + rot;
        const co = Math.cos(ang);
        const si = Math.sin(ang);
        const str = `${lb.text}...`;
        const tw = c.measureText(str).width;
        const ax = cx + co * (R + 16);
        // anchor as before, then keep the whole label inside the canvas on narrow screens
        let lx = co > 0.25 ? ax : co < -0.25 ? ax - tw : ax - tw / 2;
        lx = Math.max(4, Math.min(W - 4 - tw, lx));
        c.textAlign = "left";
        c.textBaseline = si > 0.5 ? "top" : si < -0.5 ? "bottom" : "middle";
        c.fillStyle = `rgba(255,255,255,${(0.62 * a).toFixed(3)})`;
        c.fillText(str, lx, cy + si * (R + 16));
      });

      // nucleus
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, 7);
      g.addColorStop(0, "rgba(255,255,255,.25)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(cx, cy, 7, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#fff";
      c.beginPath();
      c.arc(cx, cy, 2.2, 0, Math.PI * 2);
      c.fill();

      if (!reduced && visible) raf = requestAnimationFrame(frame);
    }

    size();
    window.addEventListener("resize", size, { passive: true });
    // pause when scrolled away
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was && !reduced) raf = requestAnimationFrame(frame);
    });
    io.observe(cv);
    raf = requestAnimationFrame(frame);
    if (reduced && document.fonts?.ready) document.fonts.ready.then(() => requestAnimationFrame(frame));

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", size);
      if (host) {
        host.removeEventListener("mousemove", onMove);
        host.removeEventListener("mouseleave", onLeave);
      }
    };
  }, [hostSelector]);

  return <canvas ref={ref} aria-hidden="true" />;
}
