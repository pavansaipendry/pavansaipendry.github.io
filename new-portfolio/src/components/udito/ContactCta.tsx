"use client";

import { useEffect, useRef } from "react";
import { siteConfig } from "@/lib/data";
import { Btn } from "./Btn";
import { LiveChat } from "./LiveChat";
import { loopLines } from "./fx";

const P = {
  a: "M -80 36 H 208 Q 218 36 218 46 V 240 Q 218 250 228 250 H 443 Q 453 250 453 260 V 455 Q 453 465 463 465 H 918 Q 928 465 928 455 V 372 Q 928 362 938 362 H 1145 Q 1155 362 1155 372 V 656 Q 1155 666 1165 666 H 1560",
  b: "M -80 56 H 224 Q 238 56 238 70 V 256 Q 238 270 252 270 H 459 Q 473 270 473 284 V 471 Q 473 485 487 485 H 894 Q 908 485 908 471 V 396 Q 908 382 922 382 H 1161 Q 1175 382 1175 396 V 672 Q 1175 686 1189 686 H 1560",
  c: "M -80 335 H 320 Q 330 335 330 345 V 598 Q 330 608 340 608 H 526 Q 536 608 536 598 V 524 Q 536 514 546 514 H 858 Q 868 514 868 524 V 745 Q 868 755 878 755 H 1210 Q 1220 755 1220 765 V 835 Q 1220 845 1230 845 H 1560",
  d: "M -80 355 H 336 Q 350 355 350 369 V 614 Q 350 628 364 628 H 502 Q 516 628 516 614 V 548 Q 516 534 530 534 H 874 Q 888 534 888 548 V 761 Q 888 775 902 775 H 1226 Q 1240 775 1240 789 V 851 Q 1240 865 1254 865 H 1560",
};

const FLOW = [
  { t: "Backend", l: "8%", top: "9.4%" },
  { t: "Data pipelines", l: "22.9%", top: "31.7%" },
  { t: "Model training", l: "69.4%", top: "44.2%" },
  { t: "Search", l: "11.1%", top: "41.3%" },
  { t: "Streaming", l: "26.7%", top: "71.7%" },
  { t: "Production", l: "64.9%", top: "78%" },
];

export function ContactCta() {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (!svg.current) return;
    return loopLines(svg.current);
  }, []);

  return (
    <section className="cta-sec on-white" id="contact" data-light>
      <div className="wrap cta-box">
        <div className="cta-grid">
          <div>
            <span className="mono tag" data-r>
              Contact
            </span>
            <h2 data-r style={{ ["--d" as string]: ".08s" }}>
              Let&apos;s build something.
            </h2>
            <p className="body-copy" data-r style={{ ["--d" as string]: ".14s" }}>
              Got a project, a role, or just want to geek out about AI? I&apos;m all ears.
            </p>
            <div className="cta-actions" data-r style={{ ["--d" as string]: ".2s" }}>
              <Btn label="Email me" href={`mailto:${siteConfig.email}`} />
              <Btn label="LinkedIn" href={siteConfig.linkedin} external ghost />
              <Btn label="GitHub" href={siteConfig.github} external ghost />
            </div>
            <a className="cta-mail" href={`mailto:${siteConfig.email}`} data-r style={{ ["--d" as string]: ".24s" }}>
              {siteConfig.email}
            </a>
          </div>
          <div id="live-chat" data-r style={{ ["--d" as string]: ".12s" }}>
            <LiveChat />
          </div>
        </div>
      </div>
      <div className="cta-flow" aria-label="What I work on">
        <svg ref={svg} className="cta-lines" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="ctaFadeL" x1="0" y1="0" x2="170" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#000" />
              <stop offset="1" stopColor="#fff" />
            </linearGradient>
            <linearGradient id="ctaFadeR" x1="1270" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#fff" />
              <stop offset="1" stopColor="#000" />
            </linearGradient>
            <mask id="ctaLineMask" maskUnits="userSpaceOnUse" x="-200" y="-100" width="2000" height="1100">
              <rect x="-200" y="-100" width="2000" height="1100" fill="#fff" />
              <rect x="0" y="-100" width="170" height="1100" fill="url(#ctaFadeL)" />
              <rect x="1270" y="-100" width="170" height="1100" fill="url(#ctaFadeR)" />
            </mask>
          </defs>
          <g mask="url(#ctaLineMask)">
            <path className="l2" d={P.b} />
            <path className="l1" d={P.a} />
            <path className="l2" d={P.d} />
            <path className="l1" d={P.c} />
            <path className="d1" d={P.a} />
            <path className="d2" d={P.b} />
            <path className="d1" data-rev="" d={P.c} />
            <path className="d2" data-rev="" d={P.d} />
          </g>
        </svg>
        {FLOW.map((f) => (
          <span key={f.t} className="fl" style={{ left: f.l, top: f.top }}>
            {f.t}
          </span>
        ))}
      </div>
    </section>
  );
}
