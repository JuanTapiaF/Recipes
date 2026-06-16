import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Trash2 } from "lucide-react";
import { useFavorites } from "@/features/favorites/useFavorites";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { FavoriteMeal } from "@/types";

type SortOption = "newest" | "oldest" | "name";

export function Favorites() {
  const { favorites, loading, remove } = useFavorites();
  const [sort, setSort] = useState<SortOption>("newest");
  const [category, setCategory] = useState<string | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(favorites.map((f) => f.category).filter(Boolean))) as string[],
    [favorites],
  );

  const visible = useMemo(() => {
    let list = favorites;
    if (category) list = list.filter((f) => f.category === category);

    return [...list].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "oldest") return a.savedAt - b.savedAt;
      return b.savedAt - a.savedAt;
    });
  }, [favorites, sort, category]);

  return (
    <main id="main" className="container py-6">
      <h1 className="mb-4 text-2xl font-bold">Your favorites</h1>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square w-full rounded-lg" />
          ))}
        </div>
      ) : favorites.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16 text-center text-muted-foreground">
          <Heart className="h-8 w-8" aria-hidden="true" />
          <p>No favorites yet. Save recipes you love to see them here, even offline.</p>
          <Button asChild className="mt-2">
            <Link to="/">Browse recipes</Link>
          </Button>
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div role="group" aria-label="Filter favorites by category" className="flex gap-2 overflow-x-auto">
              <Button
                type="button"
                size="sm"
                variant={category === null ? "default" : "outline"}
                aria-pressed={category === null}
                onClick={() => setCategory(null)}
              >
                All
              </Button>
              {categories.map((c) => (
                <Button
                  key={c}
                  type="button"
                  size="sm"
                  variant={category === c ? "default" : "outline"}
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="favorites-sort" className="text-sm text-muted-foreground">
                Sort by
              </label>
              <select
                id="favorites-sort"
                className="h-9 rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
              >
                <option value="newest">Newest saved</option>
                <option value="oldest">Oldest saved</option>
                <option value="name">Name (A-Z)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {visible.map((meal) => (
              <FavoriteCard key={meal.id} meal={meal} onRemove={() => remove(meal.id, meal.name)} />
            ))}
          </div>
        </>
      )}
    </main>
  );
}

interface FavoriteCardProps {
  meal: FavoriteMeal;
  onRemove: () => void;
}

function FavoriteCard({ meal, onRemove }: FavoriteCardProps) {
  return (
    <Card className="flex h-full flex-col overflow-hidden">
      <Link to={`/meal/${meal.id}`} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <div className="aspect-square w-full overflow-hidden bg-muted">
          {meal.thumbnail ? (
            <img src={`${meal.thumbnail}/medium`} alt={meal.name} loading="lazy" className="h-full w-full object-cover" width={300} height={300} />
          ) : null}
        </div>
      </Link>

      <CardHeader className="flex-1 pb-2">
        <CardTitle className="line-clamp-2 text-base">
          <Link to={`/meal/${meal.id}`} className="hover:underline">
            {meal.name}
          </Link>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-wrap gap-2 pt-0">
        {meal.category ? <Badge variant="secondary">{meal.category}</Badge> : null}
        {meal.area ? <Badge variant="outline">{meal.area}</Badge> : null}
      </CardContent>

      <CardFooter className="justify-end">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={`Remove ${meal.name} from favorites`}>
              <Trash2 className="h-5 w-5" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Remove favorite?</DialogTitle>
              <DialogDescription>
                "{meal.name}" will be removed from your favorites. You can add it back any time.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="destructive" onClick={onRemove}>
                Remove
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardFooter>
    </Card>
  );
}
