"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { labProjects, projects } from "@/lib/data";
import { Hud } from "./Hud";

const demo = (load: () => Promise<ComponentType>) => dynamic(load, { ssr: false });

const DEMOS: { title: string; label: string; C: ComponentType }[] = [
  { title: "NSA-mini", label: "Sparse attention", C: demo(() => import("../demos/SparseAttentionDemo").then((m) => m.SparseAttentionDemo)) },
  { title: "Reasoning SLM", label: "Training run", C: demo(() => import("../demos/TrainingRunDemo").then((m) => m.TrainingRunDemo)) },
];

export function Lab() {
  return (
    <section className="on-ink" id="lab" style={{ paddingTop: 40, paddingBottom: 110 }}>
      <div className="wrap">
        <div className="sec-head split">
          <div>
            <span className="mono tag" data-r>
              The lab
            </span>
            <h2 data-r style={{ ["--d" as string]: ".08s", marginTop: 26 }}>
              Running live, right here
            </h2>
          </div>
          <p className="body-copy" data-r style={{ ["--d" as string]: ".14s" }}>
            Two experiments shown as small simulations that run in your browser: the training run behind Reasoning SLM,
            and the sparse attention kernels from NSA-mini. Same ideas as the real code, at a size a page can hold.
          </p>
        </div>
        <div className="lab-grid">
          {DEMOS.map(({ title, label, C }, i) => {
            const p = [...projects, ...labProjects].find((x) => x.title === title);
            if (!p) return null;
            return (
              <article key={title} className="lab-item" data-r style={{ ["--d" as string]: `${0.05 * (i % 2)}s` }}>
                <Hud title={`${title} · ${label}`}>
                  <div className="screen">
                    <C />
                  </div>
                </Hud>
                <div className="cap">
                  <div>
                    <h3>{p.title}</h3>
                    <p>{p.description}</p>
                  </div>
                  {p.github ? (
                    <a className="mono" href={p.github} target="_blank" rel="noopener noreferrer">
                      Code ↗
                    </a>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
