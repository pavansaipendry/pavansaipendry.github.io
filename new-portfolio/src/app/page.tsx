"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { SmoothScrollProvider } from "@/components/SmoothScroll";
import { Header } from "@/components/udito/Header";
import { Hero } from "@/components/udito/Hero";
import { Foundation } from "@/components/udito/Foundation";
import { Numbers } from "@/components/udito/Numbers";
import { PixBand } from "@/components/udito/PixBand";
import { FeaturedUdito } from "@/components/udito/FeaturedUdito";
import { Lab } from "@/components/udito/Lab";
import { WorkRail } from "@/components/udito/WorkRail";
import { AboutBand } from "@/components/udito/AboutBand";
import { ExperienceFlow } from "@/components/udito/ExperienceFlow";
import { Research } from "@/components/udito/Research";
import { ContactCta } from "@/components/udito/ContactCta";
import { SiteFooter } from "@/components/udito/SiteFooter";
import { reveals } from "@/components/udito/fx";

const CommandPalette = dynamic(() => import("@/components/CommandPalette").then((m) => ({ default: m.CommandPalette })));

export default function Home() {
  useEffect(() => reveals(document), []);

  return (
    <SmoothScrollProvider>
      <CommandPalette />
      <div className="ud">
        <Header />
        <main id="main">
          <Hero />
          <Foundation />
          <Numbers />
          <PixBand />
          <FeaturedUdito />
          <Lab />
          <PixBand variant="rev" />
          <WorkRail />
          <AboutBand />
          <ExperienceFlow />
          <PixBand variant="wht" />
          <Research />
          <ContactCta />
        </main>
        <SiteFooter />
      </div>
    </SmoothScrollProvider>
  );
}
