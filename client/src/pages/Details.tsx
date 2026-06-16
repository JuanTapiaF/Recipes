import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Heart, Youtube } from "lucide-react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useFavorites, useIsFavorite } from "@/features/favorites/useFavorites";
import type { FavoriteMeal, Ingredient, MealDbMeal } from "@/types";

/** Extract the non-empty strIngredientN/strMeasureN pairs into a clean list. */
function getIngredients(meal: MealDbMeal): Ingredient[] {
  const ingredients: Ingredient[] = [];
  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}`]?.trim();
    const measure = meal[`strMeasure${i}`]?.trim();
    if (name) ingredients.push({ name, measure: measure ?? "" });
  }
  return ingredients;
}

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

export function Details() {
  const { id = "" } = useParams<{ id: string }>();

  const mealQuery = useQuery({
    queryKey: ["meal", id],
    queryFn: () => api.meal(id),
    enabled: Boolean(id),
  });

  const meal = mealQuery.data?.meals?.[0];
  const { favorited, refresh } = useIsFavorite(meal?.idMeal);
  const { toggle } = useFavorites();

  const ingredients = useMemo(() => (meal ? getIngredients(meal) : []), [meal]);
  const tags = useMemo(() => meal?.strTags?.split(",").map((t) => t.trim()).filter(Boolean) ?? [], [meal]);

  const handleToggle = async () => {
    if (!meal) return;
    await toggle(toFavoriteMeal(meal));
    await refresh();
  };

  if (mealQuery.isLoading) {
    return (
      <main id="main" className="container py-6">
        <Skeleton className="mb-4 h-9 w-32" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="aspect-square w-full rounded-lg" />
          <div className="space-y-3">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-40 w-full" />
          </div>
        </div>
      </main>
    );
  }

  if (mealQuery.isError || !meal) {
    return (
      <main id="main" className="container py-6">
        <Link to="/" className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:underline">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to recipes
        </Link>
        <p role="alert" className="text-destructive">
          {mealQuery.isError
            ? "Could not load this recipe. It may be unavailable offline."
            : "Recipe not found."}
        </p>
      </main>
    );
  }

  return (
    <main id="main" className="container py-6">
      <Link to="/" className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to recipes
      </Link>

      <article className="grid gap-6 md:grid-cols-2">
        <img
          src={meal.strMealThumb}
          alt={meal.strMeal}
          className="aspect-square w-full rounded-lg object-cover"
          width={500}
          height={500}
        />

        <div>
          <div className="mb-2 flex items-start justify-between gap-2">
            <h1 className="text-2xl font-bold">{meal.strMeal}</h1>
            <Button
              variant="outline"
              size="icon"
              aria-pressed={favorited}
              aria-label={favorited ? `Remove ${meal.strMeal} from favorites` : `Add ${meal.strMeal} to favorites`}
              onClick={handleToggle}
            >
              <Heart className={favorited ? "h-5 w-5 fill-destructive text-destructive" : "h-5 w-5"} />
            </Button>
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
            {meal.strCategory ? <Badge variant="secondary">{meal.strCategory}</Badge> : null}
            {meal.strArea ? <Badge variant="outline">{meal.strArea}</Badge> : null}
            {tags.map((tag) => (
              <Badge key={tag} variant="outline">
                #{tag}
              </Badge>
            ))}
          </div>

          {meal.strYoutube ? (
            <a
              href={meal.strYoutube}
              target="_blank"
              rel="noreferrer"
              className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              <Youtube className="h-4 w-4" aria-hidden="true" />
              Watch on YouTube
            </a>
          ) : null}

          <h2 className="mb-2 text-lg font-semibold">Ingredients</h2>
          <ul className="mb-4 list-inside list-disc space-y-1 text-sm">
            {ingredients.map((ingredient) => (
              <li key={ingredient.name}>
                {ingredient.measure ? `${ingredient.measure} ` : ""}
                {ingredient.name}
              </li>
            ))}
          </ul>
        </div>
      </article>

      <section className="mt-6">
        <h2 className="mb-2 text-lg font-semibold">Instructions</h2>
        <p className="whitespace-pre-line text-sm leading-relaxed">{meal.strInstructions}</p>
      </section>
    </main>
  );
}
