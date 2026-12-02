import { mkdir, readFile, writeFile } from "node:fs/promises";
import { FALLBACK_PROJECTS } from "../data/projects";

export const USER =
  (import.meta.env.PUBLIC_GITHUB_USER as string | undefined)?.trim() || "zer0devexe";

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

const decode = (t: string) =>
  t.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();

// Repos fijados del perfil. La API REST no los expone sin token, así que se
// leen del HTML público del perfil en tiempo de build.
export function getPinned(): Promise<Repo[]> {
  return cached<Repo[]>(
    cacheKey("pinned"),
    async () => {
      const res = await fetch(`https://github.com/${USER}`);
      if (!res.ok) return null;
      const html = await res.text();
      const items = html.split("pinned-item-list-item-content").slice(1);
      const repos = items.map((b): Repo | null => {
        const name = b.match(/<span class="repo"[^>]*>([\s\S]*?)<\/span>/)?.[1];
        const href = b.match(/href="(\/[^"]+)"/)?.[1];
        if (!name || !href) return null;
        return {
          name: decode(name),
          description: decode(b.match(/pinned-item-desc[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? "") || null,
          html_url: `https://github.com${href}`,
          homepage: null,
          language: b.match(/itemprop="programmingLanguage">([^<]+)</)?.[1] ?? null,
          stargazers_count: Number(b.match(/stargazers"[\s\S]*?<\/svg>\s*([\d.,k]+)/)?.[1]?.replace(/\D/g, "") || 0),
          forks_count: 0,
          pushed_at: "",
          fork: false,
        };
      }).filter((r): r is Repo => !!r);
      return repos.length ? repos : null;
    },
    [],
  );
}

// Todos los repos públicos (pestaña Repositories), sin API ni token.
export function getAllRepos(): Promise<Repo[]> {
  return cached<Repo[]>(
    cacheKey("allrepos"),
    async () => {
      const res = await fetch(`https://github.com/${USER}?tab=repositories`);
      if (!res.ok) return null;
      const html = await res.text();
      const items = html.split('itemprop="name codeRepository"').slice(1);
      const repos = items.map((b, i, arr): Repo | null => {
        const prev = i === 0 ? html.split('itemprop="name codeRepository"')[0] : arr[i - 1];
        const href = prev.match(/href="(\/[^"]+)"\s*$/)?.[1];
        const name = b.match(/>\s*([^<]+?)\s*<\/a>/)?.[1];
        if (!name || !href) return null;
        return {
          name: decode(name),
          description: decode(b.match(/itemprop="description">([\s\S]*?)<\/p>/)?.[1] ?? "") || null,
          html_url: `https://github.com${href}`,
          homepage: null,
          language: b.match(/itemprop="programmingLanguage">([^<]+)</)?.[1] ?? null,
          stargazers_count: 0,
          forks_count: 0,
          pushed_at: b.match(/datetime="([^"]+)"/)?.[1] ?? "",
          fork: /Forked from/.test(b.split("itemprop=\"description\"")[0]),
        };
      }).filter((r): r is Repo => !!r && !r.fork && r.name.toLowerCase() !== USER.toLowerCase());
      return repos.length ? repos : null;
    },
    [],
  );
}
