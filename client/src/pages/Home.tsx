import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search as SearchIcon, Shuffle } from "lucide-react";
import { api } from "@/lib/api";
import { CategoryChips } from "@/components/CategoryChips";
import { RecipeCard } from "@/components/RecipeCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import type { FavoriteMeal, MealDbMeal } from "@/types";

function toFavoriteMeal(meal: MealDbMeal): FavoriteMeal {
  return {
    id: meal.idMeal,
    name: meal.strMeal,
    category: meal.strCategory,
    area: meal.strArea,
    thumbnail: meal.strMealThumb,
    savedAt: Date.now(),
  };
}

export function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const category = searchParams.get("c");

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: () => api.categories(),
    staleTime: 60 * 60 * 1000,
  });

  const resultsQuery = useQuery({
    queryKey: ["meals", { query, category }],
    queryFn: () => {
      if (query) return api.search(query);
      if (category) return api.filter(category);
      return api.search("chicken"); // friendly default browse list
    },
  });

  const randomQuery = useQuery({
    queryKey: ["random"],
    queryFn: () => api.random(),
    enabled: false,
  });

  const meals = useMemo(() => resultsQuery.data?.meals?.map(toFavoriteMeal) ?? [], [resultsQuery.data]);

  const heading = query ? `Results for "${query}"` : category ? category : "Popular recipes";

  const handleSelectCategory = (next: string | null) => {
    const params = new URLSearchParams();
    if (next) params.set("c", next);
    setSearchParams(params);
  };

  return (
    <main id="main" className="container py-6">
      <h1 className="sr-only">Browse recipes</h1>

      <section aria-labelledby="categories-heading" className="mb-6">
        <h2 id="categories-heading" className="mb-2 text-sm font-medium text-muted-foreground">
          Categories
        </h2>
        <CategoryChips
          categories={categoriesQuery.data?.categories}
          selected={category}
          onSelect={handleSelectCategory}
          loading={categoriesQuery.isLoading}
        />
      </section>

      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">{heading}</h2>
        <Button
          variant="outline"
          size="sm"
          onClick={async () => {
            const result = await randomQuery.refetch();
            const meal = result.data?.meals?.[0];
            if (meal) window.location.assign(`/meal/${meal.idMeal}`);
          }}
        >
          <Shuffle className="mr-2 h-4 w-4" aria-hidden="true" />
          Surprise me
        </Button>
      </div>

      {resultsQuery.isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="aspect-square w-full rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : resultsQuery.isError ? (
        <p role="alert" className="text-destructive">
          Could not load recipes. {resultsQuery.error instanceof Error ? resultsQuery.error.message : ""}
        </p>
      ) : meals.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16 text-center text-muted-foreground">
          <SearchIcon className="h-8 w-8" aria-hidden="true" />
          <p>No recipes found. Try a different search or category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {meals.map((meal) => (
            <RecipeCard key={meal.id} meal={meal} />
          ))}
        </div>
      )}
    </main>
  );
}
