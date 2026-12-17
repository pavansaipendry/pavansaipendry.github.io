const STATS = [
  { value: "35x", label: "Faster replies from a live AI service I owned" },
  { value: "27", label: "Production incidents I traced to the root cause" },
  { value: "500+", label: "People using a model I trained and shipped" },
  { value: "3.92", label: "GPA for my M.S. in Computer Science" },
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
