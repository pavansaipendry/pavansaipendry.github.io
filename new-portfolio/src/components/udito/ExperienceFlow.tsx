"use client";

import { useEffect, useRef } from "react";
import { experiences } from "@/lib/data";
import { flowLines } from "./fx";

const L2 =
  "M 2918 232 H 1294 Q 1258 232 1258 268 V 586 Q 1258 622 1222 622 H 829 Q 793 622 793 658 V 1006 Q 793 1042 757 1042 H 384 Q 348 1042 348 1078 V 1426 Q 348 1462 312 1462 H 164 Q 128 1462 128 1498 V 1762 Q 128 1798 92 1798 H 40";
const L1 =
  "M 2900 250 H 1264 Q 1240 250 1240 274 V 616 Q 1240 640 1216 640 H 799 Q 775 640 775 664 V 1036 Q 775 1060 751 1060 H 354 Q 330 1060 330 1084 V 1456 Q 330 1480 306 1480 H 134 Q 110 1480 110 1504 V 1792 Q 110 1816 86 1816 H 40";

export function ExperienceFlow() {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (!svg.current) return;
    return flowLines(svg.current, (r) =>
      Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / Math.max(1, r.height - innerHeight * 0.3)))
    );
  }, []);

  return (
    <section id="experience">
      <svg ref={svg} className="uc-lines" viewBox="0 0 1440 1900" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="ucTailFade" x1="0" y1="0" x2="170" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#000" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
          <mask id="ucLineMask" maskUnits="userSpaceOnUse" x="-100" y="-100" width="4000" height="2100">
            <rect x="-100" y="-100" width="4000" height="2100" fill="#fff" />
            <rect x="0" y="-100" width="170" height="2100" fill="url(#ucTailFade)" />
          </mask>
        </defs>
        <g mask="url(#ucLineMask)">
          <path className="l2" d={L2} />
          <path className="l1" d={L1} />
          <path className="d2" d={L2} />
          <path className="d1" d={L1} />
        </g>
      </svg>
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
