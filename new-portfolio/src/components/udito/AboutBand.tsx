import { education, skills } from "@/lib/data";

export function AboutBand() {
  return (
    <section id="skills" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="band" data-r>
          <div className="split">
            <div>
              <span className="mono tag">Toolkit</span>
              <h2 style={{ marginTop: 26 }}>What I reach for</h2>
            </div>
            <div className="edu">
              {education.map((e) => (
                <div key={e.school}>
                  <b>{e.degree}</b>
                  <span>
                    {e.school} · {e.date}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="skills" style={{ marginTop: "clamp(40px, 6vh, 70px)" }}>
            {skills.map((s) => (
              <div key={s.title}>
                <h5>{s.title}</h5>
                <p>{s.items.join(" · ")}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
