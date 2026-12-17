"use client";

import type { MouseEventHandler } from "react";

/** Udito's 7x7 pixel arrow. Two copies swap on hover. */
const ARROW = "M2 0h5v1H2zM6 1h1v4H6zM5 1h1v1H5zM4 2h1v1H4zM3 3h1v1H3zM2 4h1v1H2zM1 5h1v1H1zM0 6h1v1H0z";

export function PixelArrow() {
  return (
    <i className="abox" aria-hidden="true">
      <svg viewBox="0 0 7 7" fill="currentColor"><path d={ARROW} /></svg>
      <svg viewBox="0 0 7 7" fill="currentColor"><path d={ARROW} /></svg>
    </i>
  );
}

export const PIXEL_ARROW_PATH = ARROW;

/** Text that lifts on hover: two stacked copies slide up together. */
export function Lift({ text }: { text: string }) {
  return (
    <span className="tlift">
      <em>{text}</em>
      <em aria-hidden="true">{text}</em>
    </span>
  );
}

type BtnProps = {
  label: string;
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  ghost?: boolean;
  small?: boolean;
  /** arrow points down (downloads, in-page jumps) */
  down?: boolean;
  external?: boolean;
  download?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  "data-r"?: boolean;
};

export function Btn({ label, href, onClick, ghost, small, down, external, download, type = "button", disabled, className, style, ...rest }: BtnProps) {
  const cls = ["btn", ghost && "ghost", small && "small", down && "down", className].filter(Boolean).join(" ");
  const reveal = rest["data-r"] ? { "data-r": "" } : {};
  if (href) {
    return (
      <a
        className={cls}
        href={href}
        onClick={onClick}
        style={style}
        {...reveal}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...(download ? { download: "" } : {})}
      >
        <Lift text={label} />
        <PixelArrow />
      </a>
    );
  }
  return (
    <button className={cls} type={type} onClick={onClick} disabled={disabled} style={style} {...reveal}>
      <Lift text={label} />
      <PixelArrow />
    </button>
  );
}
