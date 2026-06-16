import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { getAllFavorites, isFavorite, removeFavorite, saveFavorite } from "./db";
import type { FavoriteMeal } from "@/types";

/**
 * Provides the full favorites list plus add/remove/toggle helpers backed by IndexedDB.
 * Re-reads from IndexedDB after every mutation so all components stay in sync.
 */
export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoriteMeal[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const all = await getAllFavorites();
    setFavorites(all);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = useCallback(
    async (meal: FavoriteMeal) => {
      await saveFavorite(meal);
      await refresh();
      toast.success(`Saved "${meal.name}" to favorites`);
    },
    [refresh],
  );

  const remove = useCallback(
    async (id: string, name?: string) => {
      await removeFavorite(id);
      await refresh();
      toast(name ? `Removed "${name}" from favorites` : "Removed from favorites");
    },
    [refresh],
  );

  const toggle = useCallback(
    async (meal: FavoriteMeal) => {
      if (await isFavorite(meal.id)) {
        await remove(meal.id, meal.name);
      } else {
        await add(meal);
      }
    },
    [add, remove],
  );

  return { favorites, loading, add, remove, toggle, refresh };
}

/** Lightweight hook for a single favorite/unfavorite toggle (e.g. on a card or detail page). */
export function useIsFavorite(id: string | undefined) {
  const [favorited, setFavorited] = useState(false);

  const refresh = useCallback(async () => {
    if (!id) return;
    setFavorited(await isFavorite(id));
  }, [id]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { favorited, refresh };
}
