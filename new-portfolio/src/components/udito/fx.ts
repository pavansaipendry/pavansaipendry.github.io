/*
 * Scroll effects ported from the UDITO site: reveals, pixel dissolve bands,
 * scroll-driven flow-line tracers and looping tracers. Each returns a cleanup
 * so React effects can tear them down. Lenis drives window scrolling, so plain
 * scroll events fire for every smoothed frame.
 */

export const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Adds .in to every [data-r] inside root as it enters the viewport. */
export function reveals(root: ParentNode = document): () => void {
  const io = new IntersectionObserver(
    (es) => {
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  root.querySelectorAll("[data-r]").forEach((el) => io.observe(el));
  return () => io.disconnect();
}

type Cell = HTMLDivElement & { _t: number; _t2: number; _k: string; _s: string };

/**
 * Pixel dissolve: a band of squares that fill in one by one with scroll,
 * bottom rows first, a few flashing light blue on the way.
 * startAt(bandTopPx, viewportH) returns the scroll position where filling begins.
 */
export function pixBand(band: HTMLElement, startAt: (bandTop: number, vh: number) => number): () => void {
  const ROWS = 5;
  let cells: Cell[] = [];

  function build() {
    band.textContent = "";
    cells = [];
    const w = band.clientWidth || window.innerWidth;
    const target = w < 700 ? 46 : 82;
    const cols = Math.max(6, Math.round(w / target));
    const size = w / cols;
    band.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    band.style.gridAutoRows = `${size}px`;
    band.style.height = `${size * ROWS}px`;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < cols; c++) {
        const d = document.createElement("div") as Cell;
        d.className = "px";
        let t: number;
        let t2 = 9;
        let kind = "n";
        if (r >= ROWS - 2) {
          // bottom rows fill almost at once so the next section never peeks through
          t = Math.random() * (r === ROWS - 1 ? 0.05 : 0.14);
        } else {
          t = Math.min(0.97, (ROWS - 2 - r + Math.random() * 1.9) / (ROWS - 0.4));
          const roll = Math.random();
          if (r === 0 && roll < 0.1) kind = "h"; // never fills: ragged top seam
          else if (r <= 1 && roll >= 0.1 && roll < 0.3) kind = "p"; // settles on accent blue
          else if (roll < 0.3 && t <= 0.6) {
            kind = Math.random() < 0.45 ? "fl" : "fb"; // flashes, then settles
            t2 = t + 0.2 + Math.random() * 0.18;
          }
        }
        d._t = t;
        d._t2 = t2;
        d._k = kind;
        d._s = "";
        band.appendChild(d);
        cells.push(d);
      }
    }
  }

  let queued = false;
  function apply() {
    queued = false;
    const vh = window.innerHeight;
    const y = window.scrollY;
    const rect = band.getBoundingClientRect();
    const bandTop = rect.top + y;
    const bandBottom = rect.bottom + y;
    const end = bandBottom - vh * 0.5;
    const yNext = bandBottom - vh;
    const start = Math.min(startAt(bandTop, vh), (yNext - 0.12 * end) / 0.88);
    const p = Math.max(0, Math.min(1, (y - start) / Math.max(250, end - start)));
    for (const d of cells) {
      let s = "";
      if (d._k !== "h" && p >= d._t) {
        if (d._k === "p") s = "pb";
        else if (d._k === "fl") s = p >= d._t2 ? "on" : "al";
        else if (d._k === "fb") s = p >= d._t2 ? "on" : "ab";
        else s = "on";
      }
      if (s !== d._s) {
        d._s = s;
        d.className = s ? `px ${s}` : "px";
      }
    }
  }
  const onScroll = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(apply);
    }
  };
  let rsz: ReturnType<typeof setTimeout> | undefined;
  const onResize = () => {
    clearTimeout(rsz);
    rsz = setTimeout(() => {
      build();
      apply();
    }, 150);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  build();
  apply();
  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    clearTimeout(rsz);
  };
}

/**
 * Flow lines: bright tracers (.d1 / .d2) ride the faint rails with scroll.
 * progressFor(svgRect) maps the section's position to 0..1.
 */
export function flowLines(
  svg: SVGSVGElement,
  progressFor: (r: DOMRect) => number,
  opts: { fromStart?: boolean } = {}
): () => void {
  const tracers = Array.from(svg.querySelectorAll<SVGPathElement>(".d1, .d2"));
  const lens = tracers.map((p) => p.getTotalLength());
  const SEG = 300;
  const LEAD = SEG / 2;
  const starts = tracers.map((p) => p.getPointAtLength(0).x);
  tracers.forEach((p, i) => {
    p.style.strokeDasharray = `${SEG} ${lens[i] + SEG}`;
    p.style.strokeDashoffset = `${SEG}`;
  });
  if (prefersReduced()) return () => {};
  let prog = 0;
  let lastTs = 0;
  let raf = 0;
  const tick = (ts: number) => {
    const dt = Math.min(0.05, (ts - lastTs) / 1000) || 0;
    lastTs = ts;
    const r = svg.getBoundingClientRect();
    prog += (progressFor(r) - prog) * Math.min(1, 4.8 * dt);
    const rightOff = Math.max(0, (window.innerWidth - 1480) / 2);
    tracers.forEach((p, i) => {
      const prefix = opts.fromStart ? 0 : Math.max(0, starts[i] - 1440 - rightOff);
      const head = prefix + (lens[i] + SEG + 300 - prefix) * prog - (p.classList.contains("d2") ? LEAD : 0);
      p.style.strokeDashoffset = `${SEG - head}`;
    });
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

/**
 * Loop lines: tracers run forever; each echo (.d2) drifts behind its leader
 * and catches back up. Paths with data-rev run right to left.
 */
export function loopLines(svg: SVGSVGElement): () => void {
  const tracers = Array.from(svg.querySelectorAll<SVGPathElement>(".d1, .d2"));
  const SEG = 150;
  const SPEED = 850;
  const DRIFT_MAX = 200;
  const BREATHE = 3400;
  const echoDrift = (k: number) => DRIFT_MAX * 0.5 * (1 - Math.cos(((k % BREATHE) / BREATHE) * 2 * Math.PI));
  const conf = tracers.map((p) => {
    const len = p.getTotalLength();
    p.style.strokeDasharray = `${SEG} ${len + SEG + 900}`;
    p.style.strokeDashoffset = `${SEG}`;
    return { p, len, total: len + SEG + 600, rev: p.hasAttribute("data-rev"), echo: p.classList.contains("d2") };
  });
  if (prefersReduced() || !conf.length) return () => {};
  const cycle = Math.max(...conf.map((c) => c.total)) + DRIFT_MAX + 500;
  let t = 0;
  let lastTs = 0;
  let raf = 0;
  let visible = true;
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
  });
  io.observe(svg);
  const tick = (ts: number) => {
    const dt = Math.min(0.05, (ts - lastTs) / 1000) || 0;
    lastTs = ts;
    if (visible) {
      t = (t + dt * SPEED) % cycle;
      const drift = echoDrift(t);
      conf.forEach((c) => {
        const pr = Math.min(c.total, (t - (c.echo ? drift : 0) + cycle) % cycle);
        const head = c.rev ? c.len + SEG - pr : pr;
        c.p.style.strokeDashoffset = `${SEG - head}`;
      });
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
  };
}
