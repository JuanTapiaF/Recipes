import { Router, type Request, type Response, type NextFunction } from "express";
import { TtlCache } from "../cache.js";

const router = Router();

const API_BASE = process.env.MEALDB_API_BASE ?? "https://www.themealdb.com/api/json/v1";
const API_KEY = process.env.MEALDB_API_KEY ?? "1";

// Categories rarely change - cache them for 1 hour server-side.
const categoriesCache = new TtlCache<unknown>(60 * 60 * 1000);

/** Build a fully-qualified TheMealDB URL, injecting the secret API key. */
function mealDbUrl(path: string): string {
  return `${API_BASE}/${API_KEY}/${path}`;
}

/** Shared upstream fetch wrapper with consistent error handling. */
async function fetchFromMealDb(path: string): Promise<unknown> {
  const response = await fetch(mealDbUrl(path));

  if (!response.ok) {
    const error = new Error(`TheMealDB request failed with status ${response.status}`);
    (error as Error & { status?: number }).status = response.status;
    throw error;
  }

  return response.json();
}

/** GET /api/search?s=chicken */
router.get("/search", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const q = typeof req.query.s === "string" ? req.query.s : "";
    const data = await fetchFromMealDb(`search.php?s=${encodeURIComponent(q)}`);
    res.set("Cache-Control", "public, max-age=60");
    res.json(data);
  } catch (err) {
    next(err);
  }
});

/** GET /api/meal/:id */
router.get("/meal/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const data = await fetchFromMealDb(`lookup.php?i=${encodeURIComponent(id)}`);
    res.set("Cache-Control", "public, max-age=300");
    res.json(data);
  } catch (err) {
    next(err);
  }
});

/** GET /api/categories - served from a server-side TTL cache to cut upstream calls. */
router.get("/categories", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const cached = categoriesCache.get("categories");
    if (cached) {
      res.set("Cache-Control", "public, max-age=3600");
      return res.json(cached);
    }

    const data = await fetchFromMealDb("categories.php");
    categoriesCache.set("categories", data);
    res.set("Cache-Control", "public, max-age=3600");
    res.json(data);
  } catch (err) {
    next(err);
  }
});

/** GET /api/filter?c=Seafood */
router.get("/filter", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const category = typeof req.query.c === "string" ? req.query.c : "";
    const data = await fetchFromMealDb(`filter.php?c=${encodeURIComponent(category)}`);
    res.set("Cache-Control", "public, max-age=300");
    res.json(data);
  } catch (err) {
    next(err);
  }
});

/** GET /api/random - a single random meal */
router.get("/random", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await fetchFromMealDb("random.php");
    res.set("Cache-Control", "no-store");
    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;
