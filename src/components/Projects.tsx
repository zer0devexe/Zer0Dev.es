import { useEffect, useState, type MouseEvent } from "react";
import type { Repo } from "../lib/github";

const COLORS: Record<string, string> = {
  TypeScript: "#3178c6", JavaScript: "#f1e05a", Python: "#3572a5",
  CSS: "#a855f7", HTML: "#e34c26", Java: "#ed8b00", Shell: "#89e051",
};

const ago = (iso: string) => {
  const d = Math.max(0, (Date.now() - +new Date(iso)) / 864e5);
  if (d < 1) return "hoy";
  if (d < 30) return `hace ${Math.floor(d)} d`;
  if (d < 365) return `hace ${Math.floor(d / 30)} m`;
  return `hace ${Math.floor(d / 365)} a`;
};

function Card({ r, i }: { r: Repo; i: number }) {
  const onMove = (e: MouseEvent<HTMLElement>) => {
    const el = e.currentTarget, b = el.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.setProperty("--rx", `${(0.5 - y) * 8}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 10}deg`);
  };
  const onLeave = (e: MouseEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };
  return (
    <article
      className="card reveal"
      style={{ transitionDelay: `${(i % 2) * 90}ms` }}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <div className="card-top mono">
        <span>{String(i + 1).padStart(2, "0")}</span>
        <span>{ago(r.pushed_at)}</span>
      </div>
      <h3>{r.name}</h3>
      <p>{r.description ?? "Sin descripción todavía."}</p>
      <div className="card-meta mono">
        {r.language && (
          <span><i className="dot" style={{ background: COLORS[r.language] ?? "#7c6cff" }} />{r.language}</span>
        )}
        <span>★ {r.stargazers_count}</span>
        <span>⑂ {r.forks_count}</span>
      </div>
      <div className="card-links">
        <a href={r.html_url} target="_blank" rel="noopener noreferrer">Código ↗</a>
        {r.homepage && <a href={r.homepage} target="_blank" rel="noopener noreferrer">Demo ↗</a>}
      </div>
    </article>
  );
}

export default function Projects({ initial, user }: { initial: Repo[]; user: string }) {
  const [repos, setRepos] = useState<Repo[]>(initial);

  useEffect(() => {
    if (initial.length) return;
    fetch(`https://api.github.com/users/${user}/repos?sort=pushed&per_page=30`)
      .then((r) => (r.ok ? r.json() : []))
      .then((all: Repo[]) =>
        setRepos(
          all
            .filter((r) => !r.fork && !r.name.toLowerCase().startsWith(user.toLowerCase()))
            .slice(0, 10),
        ),
      )
      .catch(() => {});
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
      { threshold: 0.15 },
    );
    document.querySelectorAll(".card.reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [repos]);

  if (!repos.length)
    return <p className="mono muted">No pude cargar los proyectos. Míralos en github.com/{user}</p>;

  return (
    <div className="grid">
      {repos.map((r, i) => <Card key={r.name} r={r} i={i} />)}
    </div>
  );
}
