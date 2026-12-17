/* Line-art "parts" in the UDITO card style: one per motif, drawn in a 360x200 box. */
const dot = (x: number, y: number, k: string) => <rect key={k} x={x} y={y} width="6" height="6" fill="currentColor" stroke="none" />;

const chip = (
  <>
    <rect x="150" y="70" width="60" height="60" />
    <rect x="162" y="82" width="36" height="36" />
    {[78, 87, 96, 105, 114].map((y, i) => (
      <path key={`a${i}`} d={`M150 ${y} H${78 - i * 8} V38`} />
    ))}
    {[0, 1, 2, 3, 4].map((i) => dot(75 - i * 8, 30, `b${i}`))}
    {[78, 87, 96, 105, 114].map((y, i) => (
      <path key={`c${i}`} d={`M210 ${y} H${314 - i * 8} V162`} />
    ))}
    {[0, 1, 2, 3, 4].map((i) => dot(311 - i * 8, 162, `d${i}`))}
  </>
);

const nested = (
  <>
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={115 + i * 12} y={35 + i * 12} width={130 - i * 24} height={130 - i * 24} />
    ))}
    <path d="M20 100 H115" />
    <path d="M245 100 H340" />
    {dot(17, 97, "l")}
    {dot(337, 97, "r")}
  </>
);

const steps = (
  <>
    {[0, 1, 2, 3].map((i) => (
      <rect key={`s${i}`} x={30 + i * 85} y={140 - i * 40} width="34" height="34" />
    ))}
    {[0, 1, 2].map((i) =>
      [0, 5, 10].map((o) => (
        <path key={`p${i}${o}`} d={`M${64 + i * 85} ${150 - i * 40 + o} H${98 + i * 85 - o} V${117 - i * 40 + o} H${115 + i * 85}`} />
      ))
    )}
  </>
);

const pages = (
  <>
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <rect key={i} x={40 + (i % 4) * 74} y={36 + Math.floor(i / 4) * 70} width="58" height="54" />
    ))}
    {[0, 1, 2, 3].map((i) => (
      <path key={`f${i}`} d={`M${69 + i * 74} 90 V106`} />
    ))}
    <path d="M40 176 H320" />
    {dot(317, 173, "e")}
  </>
);

const wave = (
  <>
    <path d="M20 100 H70 V60 H100 V140 H130 V40 H160 V160 H190 V70 H220 V130 H250 V85 H280 V115 H310 V100 H340" />
    <path d="M20 170 H340" />
    {[60, 120, 180, 240, 300].map((x, i) => dot(x - 3, 167, `t${i}`))}
  </>
);

const lanes = (
  <>
    <path d="M30 40 H330" />
    <path d="M30 100 H330" strokeDasharray="10 10" />
    <path d="M30 160 H330" />
    <rect x="80" y="54" width="48" height="30" />
    <rect x="210" y="114" width="48" height="30" />
    <path d="M128 69 H170 V129 H210" />
    {dot(167, 97, "m")}
  </>
);

const MOTIFS = [nested, chip, steps, wave, lanes, pages];

export function Part({ i, className = "part" }: { i: number; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 360 200"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      aria-hidden="true"
    >
      {MOTIFS[i % MOTIFS.length]}
    </svg>
  );
}
