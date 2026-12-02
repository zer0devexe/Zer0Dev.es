import { useEffect, useState } from "react";
import type { Repo } from "../lib/github";

const projectDate = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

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
  }, [initial.length, user]);

  if (!repos.length) {
    return <p className="muted projects-empty">No pude cargar los proyectos. Míralos en github.com/{user}</p>;
  }

  return (
    <ul className="project-list" role="list">
      {repos.map((repo) => (
        <li className="project" key={repo.name}>
          <div className="project-heading">
            <h3>{repo.name}</h3>
            <time className="muted" dateTime={repo.pushed_at}>{projectDate.format(new Date(repo.pushed_at))}</time>
          </div>
          <p className="project-description">{repo.description ?? "Sin descripción todavía."}</p>
          <div className="project-details">
            <div className="project-meta muted">
              {repo.language && <span>{repo.language}</span>}
              <span><span aria-hidden="true">★ </span>{repo.stargazers_count}<span className="visually-hidden"> estrellas</span></span>
              <span><span aria-hidden="true">⑂ </span>{repo.forks_count}<span className="visually-hidden"> forks</span></span>
            </div>
            <div className="project-links">
              <a className="text-link" href={repo.html_url} target="_blank" rel="noopener noreferrer" aria-label={`Código de ${repo.name}`}>
                Código <span className="arrow" aria-hidden="true">↗</span>
              </a>
              {repo.homepage && (
                <a className="text-link" href={repo.homepage} target="_blank" rel="noopener noreferrer" aria-label={`Demo de ${repo.name}`}>
                  Demo <span className="arrow" aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
