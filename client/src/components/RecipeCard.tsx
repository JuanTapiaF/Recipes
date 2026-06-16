import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useIsFavorite, useFavorites } from "@/features/favorites/useFavorites";
import type { FavoriteMeal } from "@/types";

interface RecipeCardProps {
  meal: FavoriteMeal;
}

/** A single recipe preview card used in search results, category browsing, and favorites. */
export function RecipeCard({ meal }: RecipeCardProps) {
  const { favorited, refresh } = useIsFavorite(meal.id);
  const { toggle } = useFavorites();

  const handleToggle = async () => {
    await toggle(meal);
    await refresh();
  };

  return (
    <Card className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      <Link to={`/meal/${meal.id}`} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <div className="aspect-square w-full overflow-hidden bg-muted">
          {meal.thumbnail ? (
            <img
              src={`${meal.thumbnail}/medium`}
              alt={meal.name}
              loading="lazy"
              className="h-full w-full object-cover"
              width={300}
              height={300}
            />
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
        <Button
          variant="ghost"
          size="icon"
          aria-pressed={favorited}
          aria-label={favorited ? `Remove ${meal.name} from favorites` : `Add ${meal.name} to favorites`}
          onClick={handleToggle}
        >
          <Heart className={favorited ? "h-5 w-5 fill-destructive text-destructive" : "h-5 w-5"} />
        </Button>
      </CardFooter>
    </Card>
  );
}
