import type { CategoriesResponse, MealsResponse } from "@/types";

/**
 * All requests go through our own Express proxy at /api/* - the client
 * never talks to TheMealDB (and never sees the API key).
 */
const API_BASE = "/api";

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    throw new Error(`Request to ${path} failed with status ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  search: (query: string) => getJson<MealsResponse>(`/search?s=${encodeURIComponent(query)}`),
  meal: (id: string) => getJson<MealsResponse>(`/meal/${encodeURIComponent(id)}`),
  categories: () => getJson<CategoriesResponse>("/categories"),
  filter: (category: string) => getJson<MealsResponse>(`/filter?c=${encodeURIComponent(category)}`),
  random: () => getJson<MealsResponse>("/random"),
};
