import { getTitles } from "@api/titles";
import { findByImdbId, imageUrl } from "@api/tmdb";
import { toTitle } from "../mappers";
import type { Title } from "../models";

export interface HeroSlide { label: string; title: Title; backdropUrl: string | null; }

export async function getHeroSlides(): Promise<HeroSlide[]> {
  const page = await getTitles({ titleType: "movie", sort: "votes", order: "desc", limit: 50 });
  const pool = page.items.map(toTitle);
  const used = new Set<string>();

  const pick = (label: string, compare: (a: Title, b: Title) => number) => {
    const title = [...pool].sort(compare).find(t => !used.has(t.id));
    if (!title) return null;
    used.add(title.id);
    return { label, title };
  };

  const picks = [
    pick("Most popular",   (a, b) => b.votes - a.votes),
    pick("Highest rated",  (a, b) => (b.rating ?? 0) - (a.rating ?? 0)),
    pick("Newest",         (a, b) => (b.startYear ?? 0) - (a.startYear ?? 0)),
  ].filter(p => p !== null);

  return Promise.all(picks.map(async p => {
    const found = await findByImdbId(p.title.id).catch(() => null);
    const path = found?.movie_results?.[0]?.backdrop_path;
    return { ...p, backdropUrl: path ? imageUrl(path, "w1280") : null };
  }));
}