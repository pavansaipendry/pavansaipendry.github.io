"use client";

import { useEffect, useRef } from "react";
import { flowLines } from "./fx";
import { Btn } from "./Btn";

const L2 = "M 2918 214 H 1238 Q 1202 214 1202 250 V 451 Q 1202 487 1166 487 H 774 Q 738 487 738 523 V 882 Q 738 918 702 918 H 40";
const L1 = "M 2900 232 H 1208 Q 1184 232 1184 256 V 481 Q 1184 505 1160 505 H 744 Q 720 505 720 529 V 912 Q 720 936 696 936 H 40";

export function Foundation() {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (!svg.current) return;
    return flowLines(svg.current, (r) =>
      Math.min(1, Math.max(0, (innerHeight * 0.95 - r.top) / (innerHeight * 0.8)))
    );
  }, []);

  return (
    <section className="foundation" id="about">
      <div className="wrap">
        <div className="fnd-grid">
          <div>
            <span className="mono tag" data-r>
              About
            </span>
            <h2 data-r style={{ ["--d" as string]: ".08s" }}>
              I build the engines underneath
            </h2>
          </div>
          <div className="fnd-right">
            <h3 data-r>
              I&apos;ve written production code at LinkedIn, owned a live AI service at the University of Kansas from
              design to on-call, and shipped a startup&apos;s product on my own in 3 months.
            </h3>
            <p className="body-copy" data-r style={{ ["--d" as string]: ".08s" }}>
              What ties it together is systems that stay correct when something breaks: writes that never duplicate when
              a worker crashes, releases that roll themselves back, and models I train, measure and serve myself.
            </p>
            <div data-r style={{ ["--d" as string]: ".14s" }}>
              <Btn label="See the work" href="#work" down ghost />
            </div>
          </div>
        </div>
      </div>
      <div className="fnd-flow" aria-hidden="true">
        <svg ref={svg} className="fnd-lines" viewBox="0 0 1440 1000" preserveAspectRatio="none">
          <defs>
            <linearGradient id="fndTailFade" x1="0" y1="0" x2="420" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#000" />
              <stop offset="1" stopColor="#fff" />
            </linearGradient>
            <mask id="fndLineMask" maskUnits="userSpaceOnUse" x="-100" y="-100" width="4000" height="1200">
              <rect x="-100" y="-100" width="4000" height="1200" fill="#fff" />
              <rect x="0" y="-100" width="420" height="1200" fill="url(#fndTailFade)" />
            </mask>
          </defs>
          <g mask="url(#fndLineMask)">
            <path className="l2" d={L2} />
            <path className="l1" d={L1} />
            <path className="d2" d={L2} />
            <path className="d1" d={L1} />
          </g>
        </svg>
      </div>
    </section>
  );
}
