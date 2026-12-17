"use client";

import { siteConfig } from "@/lib/data";
import { Btn } from "./Btn";
import { HeroNet } from "./HeroNet";

export function Hero() {
  return (
    <section className="hero" id="top">
      <div className="viz">
        <HeroNet hostSelector=".hero" />
      </div>
      <div className="wrap hero-top mono" data-r>
        <span>Irving, TX</span>
        <span className="hide-m">Software engineer · AI / ML</span>
      </div>
      <div className="wrap hero-body">
        <span className="mono tag" data-r>
          Pavan Sai Reddy Pendry
        </span>
        <h1 data-r style={{ ["--d" as string]: ".08s", marginTop: 22 }}>
          From paper to production
        </h1>
        <p className="hero-sub" data-r style={{ ["--d" as string]: ".16s" }}>
          {siteConfig.description.replace(" - from paper to production.", ".")} Latest build: <b>UDITO</b>, live
          meeting intelligence for the Mac.
        </p>
        <div className="hero-cta" data-r style={{ ["--d" as string]: ".24s" }}>
          <Btn label="See UDITO" href="#udito" down />
          <Btn label="Talk to me live" href="#contact" ghost />
        </div>
      </div>
      <div className="wrap hero-foot mono hide-m">
        <span className="scroll-cue">
          Scroll <i aria-hidden="true" />
        </span>
      </div>
    </section>
  );
}
