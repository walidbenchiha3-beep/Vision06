import { Nav, Footer } from "./Chrome";
import type { Section } from "@/lib/legal";

export function LegalPage({ title, sections, intro }: { title: string; sections: Section[]; intro?: string }) {
  return (<><Nav /><main className="wrap prose" style={{ padding: "70px 0 90px" }}>
    <span className="eyebrow">Version 1.0 · décembre 2026</span>
    <h1 style={{ fontSize: "clamp(34px,6vw,52px)", marginTop: 14 }}>{title}</h1>
    {intro && <p className="lead" style={{ marginTop: 16 }}>{intro}</p>}
    {sections.map((s) => <div key={s.h}><h2>{s.h}</h2><p>{s.p}</p></div>)}
  </main><Footer /></>);
}
