/** Raw meal shape as returned by TheMealDB (subset of fields we use). */
export interface MealDbMeal {
  idMeal: string;
  strMeal: string;
  strDrinkAlternate?: string | null;
  strCategory?: string;
  strArea?: string;
  strInstructions?: string;
  strMealThumb?: string;
  strTags?: string | null;
  strYoutube?: string;
  strSource?: string | null;
  [key: `strIngredient${number}`]: string | undefined;
  [key: `strMeasure${number}`]: string | undefined;
}

export interface MealDbCategory {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string;
  strCategoryDescription: string;
}

export interface MealsResponse {
  meals: MealDbMeal[] | null;
}

export interface CategoriesResponse {
  categories: MealDbCategory[];
}

/** A single ingredient + measure pair, derived from the flat strIngredientN/strMeasureN fields. */
export interface Ingredient {
  name: string;
  measure: string;
}

/** Minimal meal record persisted to IndexedDB for offline favorites. */
export interface FavoriteMeal {
  id: string;
  name: string;
  category?: string;
  area?: string;
  thumbnail?: string;
  savedAt: number;
}
