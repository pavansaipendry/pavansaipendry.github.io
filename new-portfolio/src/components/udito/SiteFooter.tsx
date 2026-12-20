"use client";

import { navLinks, siteConfig } from "@/lib/data";
import { useLenisScrollTo } from "../SmoothScroll";

export function SiteFooter() {
  const scrollTo = useLenisScrollTo();
  return (
    <footer className="u-foot">
      <div className="wrap">
        <div className="foot-grid">
          <p className="pitch">Software engineer · Backend, data and ML. Building systems that hold up in production.</p>
          <div className="foot-col">
            <h5>Sections</h5>
            {navLinks.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </div>
          <div className="foot-col">
            <h5>Connect</h5>
            <a href={`mailto:${siteConfig.email}`}>Email</a>
            <a href={siteConfig.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href={siteConfig.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a href="https://babyjay.bot" target="_blank" rel="noopener noreferrer">
              BabyJay
            </a>
          </div>
          <div className="foot-col">
            <h5>Résumé</h5>
            <a href="/resume/Pavan_Pendry_Resume.pdf?v=20261220" target="_blank" rel="noopener noreferrer">
              SWE + ML
            </a>
            <a href="/resume/Pavan_Pendry_GenAI_Resume.pdf?v=20261220" target="_blank" rel="noopener noreferrer">
              Gen AI
            </a>
          </div>
        </div>
        <span className="watermark" aria-hidden="true">
          PAVAN
        </span>
        <div className="foot-base">
          <span>
            © {new Date().getFullYear()} {siteConfig.name}
          </span>
          <button type="button" onClick={() => scrollTo(0, { duration: 1.4 })}>
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
