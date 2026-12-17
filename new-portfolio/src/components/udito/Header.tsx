"use client";

import { useEffect, useRef } from "react";
import { navLinks } from "@/lib/data";
import { Btn, Lift } from "./Btn";

/** Fixed header. Flips to blue-on-white while its midline sits over a [data-light] section. */
export function Header() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const head = ref.current;
    if (!head) return;
    let queued = false;
    const apply = () => {
      queued = false;
      const mid = head.offsetHeight / 2;
      let light = false;
      document.querySelectorAll<HTMLElement>("[data-light]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) light = true;
      });
      head.classList.toggle("on-light", light);
    };
    const on = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(apply);
      }
    };
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on, { passive: true });
    apply();
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);

  const openPalette = () =>
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true, ctrlKey: true }));

  return (
    <header className="u-head" ref={ref}>
      <div className="head-inner">
        <a className="logo" href="#top" aria-label="Pavan Pendry, back to top">
          <i aria-hidden="true" />
          PAVAN
        </a>
        <nav className="nav-box hide-m" aria-label="Sections">
          {navLinks.map((l) => (
            <a key={l.href} className="lnk" href={l.href}>
              <Lift text={l.label} />
            </a>
          ))}
        </nav>
        <div className="head-links">
          <button type="button" className="kbd-hint hide-m" onClick={openPalette} aria-label="Open command menu">
            ⌘K
          </button>
          <Btn small label="Résumé" href="/resume/Pavan_Pendry_Resume.pdf" external />
        </div>
      </div>
    </header>
  );
}
