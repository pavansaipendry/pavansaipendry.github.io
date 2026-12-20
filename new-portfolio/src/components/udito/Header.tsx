"use client";

import { useEffect, useRef } from "react";
import { navLinks } from "@/lib/data";
import { Btn, Lift } from "./Btn";

/** Fixed header. Takes on the colour of the section beneath it and flips to blue-on-white over light ones. */
export function Header() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const head = ref.current;
    if (!head) return;
    let queued = false;
    // Background of the page section under the header. Cards, windows and other
    // floating pieces inside a section are skipped, so the header follows the section itself.
    const opaque = (n: Element | null): number[] | null => {
      while (n && n !== document.documentElement) {
        const m = getComputedStyle(n).backgroundColor.match(/rgba?\(([^)]+)\)/);
        if (m) {
          const [r, g, b, a = 1] = m[1].split(",").map((v) => parseFloat(v));
          if (a > 0.5) return [r, g, b];
        }
        n = n.parentElement;
      }
      return null;
    };
    const bgUnder = (y: number): number[] => {
      const el = document.elementsFromPoint(innerWidth / 2, y).find((e) => !head.contains(e));
      let block: Element | null = el ?? null;
      while (block && block.parentElement && !block.parentElement.matches("main, .ud, body")) {
        block = block.parentElement;
      }
      return opaque(block) ?? [4, 74, 179];
    };
    const apply = () => {
      queued = false;
      const [r, g, b] = bgUnder(head.offsetHeight + 2);
      const light = 0.2126 * r + 0.7152 * g + 0.0722 * b > 160;
      head.classList.toggle("on-light", light);
      const solid = window.scrollY > 24;
      head.classList.toggle("solid", solid);
      if (solid) {
        head.style.setProperty("--head-bg", `rgba(${r}, ${g}, ${b}, 0.86)`);
        head.style.setProperty("--head-line", light ? "rgba(4, 74, 179, 0.12)" : "rgba(255, 255, 255, 0.08)");
      }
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
      <div className="wrap head-inner">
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
          <Btn small label="Résumé" href="/resume/Pavan_Pendry_Resume.pdf?v=20261220" external />
        </div>
      </div>
    </header>
  );
}
