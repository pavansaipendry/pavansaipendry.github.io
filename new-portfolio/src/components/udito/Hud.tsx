import type { ReactNode } from "react";

/** UDITO's translucent app window, reused as a frame. */
export function Hud({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={`hudwin${className ? ` ${className}` : ""}`}>
      <div className="tlrow" aria-hidden="true">
        <span className="tl r" />
        <span className="tl y" />
        <span className="tl g" />
        <span className="wtitle">{title}</span>
      </div>
      {children}
    </div>
  );
}
