import { publications } from "@/lib/data";

export function Research() {
  return (
    <section id="research" data-light style={{ paddingTop: 24 }}>
      <div className="wrap">
        <div className="sec-head split">
          <div>
            <span className="mono tag" data-r>
              Research
            </span>
            <h2 data-r style={{ ["--d" as string]: ".08s", marginTop: 26 }}>
              Published along the way
            </h2>
          </div>
        </div>
        <div className="notes">
          {publications.map((p, i) => (
            <article key={p.shortTitle} className="note" data-r style={{ ["--d" as string]: `${0.06 * i}s` }}>
              <div className="meta mono">
                <b>{p.venue ?? "Talks"}</b>
                <time>{p.year}</time>
              </div>
              <h3>{p.shortTitle}</h3>
              <p>{p.description}</p>
              {p.url || p.pdf ? (
                <div className="nlinks mono">
                  {p.url ? (
                    <a href={p.url} target="_blank" rel="noopener noreferrer">
                      Paper ↗
                    </a>
                  ) : null}
                  {p.pdf ? (
                    <a href={p.pdf} target="_blank" rel="noopener noreferrer">
                      PDF ↓
                    </a>
                  ) : null}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
