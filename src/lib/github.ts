import { mkdir, readFile, writeFile } from "node:fs/promises";
import { FALLBACK_PROJECTS } from "../data/projects";

export const USER =
  (import.meta.env.PUBLIC_GITHUB_USER as string | undefined)?.trim() || "Zer0Dev-exe";

export interface Repo {
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  topics?: string[];
  fork: boolean;
}

export interface Profile {
  public_repos: number;
  followers: number;
  avatar_url: string;
}

const token = import.meta.env.GITHUB_TOKEN as string | undefined;
const headers: Record<string, string> = {
  Accept: "application/vnd.github+json",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

// La API anónima de GitHub solo permite 60 peticiones/hora por IP (si no, 403).
// Cacheamos en disco y, si falla, servimos lo último que tengamos.
const DIR = new URL("../../node_modules/.cache/", import.meta.url);
const TTL = 60 * 60 * 1000;

async function cached<T>(key: string, fetcher: () => Promise<T | null>, fallback: T): Promise<T> {
  const file = new URL(`zer0-${key}.json`, DIR);
  let stored: { at: number; data: T } | null = null;
  try { stored = JSON.parse(await readFile(file, "utf8")); } catch {}
  if (stored && Date.now() - stored.at < TTL) return stored.data;
  try {
    const data = await fetcher();
    if (data) {
      await mkdir(DIR, { recursive: true });
      await writeFile(file, JSON.stringify({ at: Date.now(), data }));
      return data;
    }
  } catch {}
  return stored ? stored.data : fallback;
}

const cacheKey = (name: string) =>
  `${name}-${USER.toLowerCase().replace(/[^a-z0-9_-]/g, "_")}`;

export function getRepos(limit = 10): Promise<Repo[]> {
  return cached<Repo[]>(
    cacheKey("repos"),
    async () => {
      const res = await fetch(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=30`, { headers });
      if (!res.ok) return null;
      const all: Repo[] = await res.json();
      if (!Array.isArray(all)) return null;
      const filtered = all
        .filter((r) => !r.fork && r.name.toLowerCase() !== `${USER.toLowerCase()}.github.io` && r.name.toLowerCase() !== USER.toLowerCase())
        .sort((a, b) => +new Date(b.pushed_at) - +new Date(a.pushed_at))
        .slice(0, 10);
      return filtered.length > 0 ? filtered : null;
    },
    FALLBACK_PROJECTS,
  ).then((r) => (r.length > 0 ? r : FALLBACK_PROJECTS).slice(0, limit));
}

export function getProfile(): Promise<Profile> {
  return cached<Profile>(
    cacheKey("profile"),
    async () => {
      const res = await fetch(`https://api.github.com/users/${USER}`, { headers });
      return res.ok ? await res.json() : null;
    },
    { public_repos: 27, followers: 11, avatar_url: `https://github.com/${USER}.png` },
  );
}
