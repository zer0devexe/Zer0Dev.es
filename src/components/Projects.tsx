import { useEffect, useState } from "react";
import { FALLBACK_PROJECTS } from "../data/projects";
import type { Repo } from "../lib/github";

const projectDate = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const relativeDate = new Intl.RelativeTimeFormat("es-ES", {
  numeric: "auto",
});

function formatRelativeDate(iso: string): string {
  const timestamp = new Date(iso).getTime();
  if (Number.isNaN(timestamp)) return "";
  const diffDays = Math.round((timestamp - Date.now()) / 86_400_000);
  if (diffDays > 0) return projectDate.format(new Date(timestamp));
  if (Math.abs(diffDays) < 7) return relativeDate.format(diffDays, "day");
  const diffWeeks = Math.round(diffDays / 7);
  if (Math.abs(diffWeeks) < 5) return relativeDate.format(diffWeeks, "week");
  const diffMonths = Math.round(diffDays / 30);
  if (Math.abs(diffMonths) < 12) return relativeDate.format(diffMonths, "month");
  return relativeDate.format(Math.round(diffDays / 365), "year");
}

export default function Projects({ initial, user }: { initial: Repo[]; user: string }) {
  const [repos, setRepos] = useState<Repo[]>(initial.length ? initial : FALLBACK_PROJECTS);

  useEffect(() => {
    if (initial.length) return;
    let cancelled = false;
    fetch(`https://api.github.com/users/${user}/repos?sort=pushed&per_page=30`)
      .then((r) => (r.ok ? r.json() : []))
      .then((all: Repo[]) => {
        if (cancelled || !Array.isArray(all)) return;
        const filtered = all
          .filter((r) => !r.fork && !r.name.toLowerCase().startsWith(user.toLowerCase()))
          .slice(0, 10);
        setRepos(filtered.length ? filtered : FALLBACK_PROJECTS);
      })
      .catch(() => {
        if (!cancelled) setRepos(FALLBACK_PROJECTS);
      });
    return () => {
      cancelled = true;
    };
  }, [initial.length, user]);

  const visibleRepos = repos.length ? repos : FALLBACK_PROJECTS;

  return (
    <ul className="project-list" role="list">
      {visibleRepos.map((repo) => {
        const description = repo.description ?? "Sin descripción todavía.";
        const timestamp = new Date(repo.pushed_at).getTime();
        const exactDate = Number.isNaN(timestamp) ? undefined : projectDate.format(timestamp);
        return (
          <li className="project" key={repo.name}>
            <div className="project-heading">
              <h3><a href={repo.html_url} target="_blank" rel="noopener noreferrer">{repo.name}</a></h3>
              {repo.language && <span className="project-lang">{repo.language}</span>}
            </div>
            <p
              className="project-description"
              title={description}
              style={{
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {description}
            </p>
            <div className="project-details">
              <div className="project-meta muted">
                {repo.language && <span>{repo.language}</span>}
                <time dateTime={repo.pushed_at} title={exactDate} suppressHydrationWarning>
                  {formatRelativeDate(repo.pushed_at)}
                </time>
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
        );
      })}
    </ul>
  );
}
