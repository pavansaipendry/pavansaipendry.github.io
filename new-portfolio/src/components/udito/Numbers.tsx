const STATS = [
  { value: "10+", label: "Projects shipped" },
  { value: "02", label: "Peer-reviewed papers" },
  { value: "7.3K", label: "Courses served" },
  { value: "82%", label: "User approval" },
];

export function Numbers() {
  return (
    <section style={{ paddingTop: 40, paddingBottom: 120 }}>
      <div className="wrap center">
        <span className="mono tag" data-r>
          By the numbers
        </span>
        <div className="tiles">
          {STATS.map((s, i) => (
            <div key={s.label} className="tile" data-r style={{ ["--d" as string]: `${0.06 * i}s` }}>
              <b>{s.value}</b>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
