/*
 * Labeled flow diagrams for the project cards: how each system works, in UDITO's thin line style.
 * Drawn in a 360x200 box. Numbers on them come from the same sources as the card text.
 */
import type { ReactNode } from "react";

type Anchor = "start" | "middle" | "end";

function T({ x, y, c, a = "start", s = 8.5, sky, dim }: { x: number; y: number; c: string; a?: Anchor; s?: number; sky?: boolean; dim?: boolean }) {
  return (
    <text x={x} y={y} textAnchor={a} fontSize={s} className={`pd-t${sky ? " pd-sky" : ""}${dim ? " pd-dim" : ""}`}>
      {c}
    </text>
  );
}

function Box({ x, y, w, h = 26, c, hi }: { x: number; y: number; w: number; h?: number; c: string; hi?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} className={hi ? "pd-hi" : undefined} />
      <T x={x + w / 2} y={y + h / 2 + 3} c={c} a="middle" />
    </g>
  );
}

function Arrow({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return (
    <g>
      <path d={`M${x1} ${y1} L${x2} ${y2}`} />
      <path d={`M${x2 - 5} ${y2 - 3.5} L${x2} ${y2} L${x2 - 5} ${y2 + 3.5}`} />
    </g>
  );
}

const sq = (x: number, y: number, sky?: boolean) => (
  <rect x={x} y={y} width="7" height="7" className={sky ? "pd-fill-sky" : "pd-fill"} />
);

const gpuops = (
  <>
    <Box x={6} y={14} w={62} c="AGENT" />
    <Arrow x1={68} y1={27} x2={92} y2={27} />
    <Box x={92} y={14} w={78} c="MCP SERVER" />
    <Arrow x1={170} y1={27} x2={192} y2={27} />
    <Box x={192} y={14} w={70} c="APPROVE $" hi />
    <Arrow x1={262} y1={27} x2={284} y2={27} />
    <Box x={284} y={14} w={70} c="GPU RUN" />
    <T x={30} y={64} c="LOSS" s={8} dim />
    <path d="M30 70 C70 100 110 128 150 140 C175 147 192 151 205 153" />
    <path className="pd-sky" d="M205 153 L222 150 L232 84 L244 92 L256 80 L268 88" />
    <T x={236} y={76} c="LOSS SPIKE" a="middle" s={8} sky />
    {sq(191, 146)}
    <T x={194} y={172} c="LAST GOOD CHECKPOINT" a="middle" s={8} />
    <path d="M256 96 C250 150 222 168 202 156" strokeDasharray="4 4" />
    <path d="M207 160 L201 156 L208 152" />
    <T x={258} y={140} c="ROLLBACK" s={8} />
    <path d="M205 153 C240 160 290 166 340 170" strokeDasharray="2 3" opacity=".7" />
    <T x={340} y={186} c="NEW RUN" a="end" s={8} dim />
  </>
);

const coalmine = (
  <>
    <Box x={4} y={14} w={78} c="NEW PROMPT" />
    <Arrow x1={82} y1={27} x2={98} y2={27} />
    <Box x={98} y={14} w={64} c="SHADOW" />
    <Arrow x1={162} y1={27} x2={180} y2={27} />
    <Box x={180} y={14} w={34} c="1%" hi />
    <Arrow x1={214} y1={27} x2={228} y2={27} />
    <rect x={228} y={14} width={36} height={26} />
    <T x={246} y={30} c="···" a="middle" />
    <Arrow x1={264} y1={27} x2={278} y2={27} />
    <Box x={278} y={14} w={76} c="100%" />
    {[197, 246, 316].map((x) => (
      <path key={x} d={`M${x} 40 V86`} opacity=".6" />
    ))}
    <path d="M110 90 H354" />
    <T x={354} y={118} c="SPRT + CUSUM CHECKS" a="end" s={8} dim />
    {sq(193.5, 86.5, true)}
    <T x={204} y={104} c="REGRESSION" s={8} sky />
    <path d="M197 98 C197 136 150 142 100 142" strokeDasharray="4 4" />
    <path d="M105 138.5 L99 142 L105 145.5" />
    <Box x={6} y={129} w={92} c="AUTO ROLLBACK" hi />
    <T x={6} y={178} c="CAUGHT 1,065 REQUESTS IN, +0.2 MS" s={8.5} sky />
  </>
);

const reasoningSlm = (
  <>
    {[
      { x: 6, y: 140, c: "DATA", sub: "841M TOKENS" },
      { x: 94, y: 102, c: "PRETRAIN", sub: "A100" },
      { x: 182, y: 64, c: "SFT", sub: "5% → 35.7%" },
      { x: 270, y: 26, c: "GRPO (RL)", sub: "91% HELD-OUT", hi: true },
    ].map((b, i, all) => (
      <g key={b.c}>
        <Box x={b.x} y={b.y} w={84} h={28} c={b.c} hi={b.hi} />
        <T x={b.x + 42} y={b.y + 42} c={b.sub} a="middle" s={8} sky={b.hi} dim={!b.hi} />
        {i < all.length - 1 ? (
          <g>
            <path d={`M${b.x + 84} ${b.y + 14} H${b.x + 87} V${all[i + 1].y + 14}`} />
            <path d={`M${b.x + 83.5} ${all[i + 1].y + 19} L${b.x + 87} ${all[i + 1].y + 14} L${b.x + 90.5} ${all[i + 1].y + 19}`} />
          </g>
        ) : null}
      </g>
    ))}
    <T x={6} y={18} c="118M PARAMETERS, BUILT END TO END" s={8} dim />
  </>
);

const towers = (
  <>
    {[0, 1].map((t) => {
      const x = 8 + t * 60;
      return (
        <g key={t}>
          {[0, 1, 2].map((l) => (
            <rect key={l} x={x + l * 3} y={128 - l * 30} width={46 - l * 6} height={18} />
          ))}
          <path d={`M${x + 23} ${146} V160`} />
          <T x={x + 23} y={174} c={t === 0 ? "USER" : "MOVIE"} a="middle" s={8} />
          <path d={`M${x + 23} 68 V54 L132 40`} />
        </g>
      );
    })}
    <circle cx={136} cy={40} r={5} />
    <T x={136} y={24} c="MATCH" a="middle" s={8} dim />
    <Arrow x1={141} y1={40} x2={158} y2={40} />
    <Box x={158} y={27} w={66} c="FAISS" />
    <T x={191} y={66} c="28X FASTER" a="middle" s={8} dim />
    <T x={191} y={77} c="AT 1M ITEMS" a="middle" s={8} dim />
    <Arrow x1={224} y1={40} x2={240} y2={40} />
    <Box x={240} y={27} w={114} c="RERANK" hi />
    <T x={297} y={20} c="LAMBDAMART" a="middle" s={8} dim />
    {[104, 90, 76, 62, 48].map((w, i) => (
      <g key={w}>
        {sq(246, 70 + i * 16, i === 0)}
        <path d={`M258 ${73.5 + i * 16} H${258 + w * 0.92}`} opacity={1 - i * 0.12} />
      </g>
    ))}
    <T x={246} y={164} c="RANKED FOR YOU" s={8} dim />
    <T x={130} y={190} c="+26% TOP-10 RECALL VS EASE" s={8.5} sky />
  </>
);

const banyan = (
  <>
    <rect x={14} y={14} width={18} height={22} />
    <rect x={38} y={14} width={18} height={22} />
    <rect x={62} y={14} width={18} height={22} />
    <T x={90} y={29} c="YOUR PDFS, PAGES, NOTES" s={8} dim />
    <path d="M47 36 V84" strokeDasharray="3 3" opacity=".6" />
    <Box x={6} y={84} w={64} c="QUESTION" />
    <path d="M70 97 H86 V52 H100" />
    <path d="M86 97 V142 H100" />
    <path d="M95 48.5 L100 52 L95 55.5" />
    <path d="M95 138.5 L100 142 L95 145.5" />
    <Box x={100} y={39} w={76} c="KEYWORD" />
    <Box x={100} y={129} w={76} c="VECTOR" />
    <path d="M176 52 H192 V97" />
    <path d="M176 142 H192 V97" />
    <Arrow x1={192} y1={97} x2={204} y2={97} />
    <Box x={204} y={84} w={52} c="FUSE" />
    <Arrow x1={256} y1={97} x2={268} y2={97} />
    <Box x={268} y={84} w={58} c="RERANK" hi />
    <path d="M297 110 V128" />
    <rect x={226} y={128} width={128} height={58} />
    <T x={234} y={143} c="ANSWER" />
    <path d="M234 154 H322" opacity=".6" />
    <path d="M234 164 H300" opacity=".6" />
    <rect x={324} y={149} width={14} height={11} className="pd-sky" />
    <T x={331} y={157.5} c="1" a="middle" s={7.5} sky />
    <rect x={302} y={159} width={14} height={11} className="pd-sky" />
    <T x={309} y={167.5} c="2" a="middle" s={7.5} sky />
    <T x={234} y={180} c="EVERY CLAIM CITED" s={7.5} dim />
  </>
);

const chemExtract = (
  <>
    <rect x={6} y={20} width={88} height={124} />
    {[40, 58, 76, 94, 112].map((y, i) => (
      <path
        key={y}
        d={`M16 ${y} q6 -7 12 0 t12 0 t12 0 t12 0${i % 2 ? "" : " t12 0"}`}
        opacity=".75"
      />
    ))}
    <path d="M18 128 l6 -8 l6 8 l6 -8" opacity=".75" />
    <T x={50} y={160} c="HANDWRITTEN PAGE" a="middle" s={8} dim />
    <Arrow x1={94} y1={70} x2={106} y2={70} />
    <Box x={106} y={57} w={96} c="2 VISION PASSES" />
    <Arrow x1={154} y1={83} x2={154} y2={101} />
    <Box x={106} y={101} w={96} c="VALIDATE" />
    <T x={154} y={142} c="25+ QUANTITY TYPES" a="middle" s={8} dim />
    <Arrow x1={202} y1={70} x2={212} y2={70} />
    <rect x={212} y={20} width={142} height={124} />
    {[
      { y: 42, c: "MASS", u: "G" },
      { y: 66, c: "TEMP", u: "°C" },
      { y: 90, c: "VOLUME", flag: true },
      { y: 114, c: "YIELD", u: "%" },
    ].map((f) => (
      <g key={f.c}>
        <T x={220} y={f.y + 4} c={f.c} s={8} />
        {f.flag ? (
          <g>
            <rect x={270} y={f.y - 6} width={14} height={13} className="pd-sky" />
            <T x={277} y={f.y + 4} c="?" a="middle" s={8.5} sky />
            <T x={290} y={f.y + 4} c="FLAGGED" s={8} sky />
          </g>
        ) : (
          <g>
            <path d={`M270 ${f.y + 1} H318`} opacity=".7" />
            <T x={324} y={f.y + 4} c={f.u ?? ""} s={8} dim />
          </g>
        )}
      </g>
    ))}
    <T x={220} y={136} c="QUOTED FROM THE PAGE" s={7.5} dim />
    <T x={6} y={186} c="FLAGS UNCLEAR FIELDS INSTEAD OF GUESSING: 406 OF 407" s={8.5} sky />
  </>
);

const DIAGRAMS: Record<string, ReactNode> = {
  gpuops,
  coalmine,
  "Reasoning SLM": reasoningSlm,
  "Two-tower recommender": towers,
  Banyan: banyan,
  "chem-extract": chemExtract,
};

export const hasDiagram = (title: string) => title in DIAGRAMS;

export function ProjectDiagram({ title }: { title: string }) {
  const d = DIAGRAMS[title];
  if (!d) return null;
  return (
    <svg
      className="part pd"
      viewBox="0 0 360 200"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      role="img"
      aria-label={`How ${title} works`}
    >
      {d}
    </svg>
  );
}
