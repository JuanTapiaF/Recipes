import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { MealDbCategory } from "@/types";

interface CategoryChipsProps {
  categories: MealDbCategory[] | undefined;
  selected: string | null;
  onSelect: (category: string | null) => void;
  loading?: boolean;
}

/** Horizontally scrollable list of category filter chips. */
export function CategoryChips({ categories, selected, onSelect, loading }: CategoryChipsProps) {
  if (loading) {
    return (
      <div className="flex gap-2 overflow-x-auto pb-2" aria-hidden="true">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-24 shrink-0 rounded-full" />
        ))}
      </div>
    );
  }

  return (
    <div role="group" aria-label="Filter by category" className="flex gap-2 overflow-x-auto pb-2">
      <Button
        type="button"
        variant={selected === null ? "default" : "outline"}
        size="sm"
        className="shrink-0 rounded-full"
        aria-pressed={selected === null}
        onClick={() => onSelect(null)}
      >
        All
      </Button>
      {categories?.map((category) => (
        <Button
          key={category.idCategory}
          type="button"
          variant={selected === category.strCategory ? "default" : "outline"}
          size="sm"
          className="shrink-0 rounded-full"
          aria-pressed={selected === category.strCategory}
          onClick={() => onSelect(category.strCategory)}
        >
          {category.strCategory}
        </Button>
      ))}
    </div>
  );
}
