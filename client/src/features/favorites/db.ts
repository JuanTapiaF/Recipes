import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { FavoriteMeal } from "@/types";

interface RecipesDb extends DBSchema {
  favorites: {
    key: string;
    value: FavoriteMeal;
    indexes: { "by-savedAt": number };
  };
}

const DB_NAME = "recipes-db";
const DB_VERSION = 1;
const STORE = "favorites";

let dbPromise: Promise<IDBPDatabase<RecipesDb>> | null = null;

/** Lazily open (and upgrade) the shared IndexedDB instance. */
function getDb(): Promise<IDBPDatabase<RecipesDb>> {
  if (!dbPromise) {
    dbPromise = openDB<RecipesDb>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore(STORE, { keyPath: "id" });
        store.createIndex("by-savedAt", "savedAt");
      },
    });
  }
  return dbPromise;
}

/** Save (or overwrite) a favorite, keyed by meal ID. */
export async function saveFavorite(meal: FavoriteMeal): Promise<void> {
  const db = await getDb();
  await db.put(STORE, meal);
}

/** Remove a favorite by meal ID. No-op if it doesn't exist. */
export async function removeFavorite(id: string): Promise<void> {
  const db = await getDb();
  await db.delete(STORE, id);
}

/** Look up a single favorite by meal ID. */
export async function getFavorite(id: string): Promise<FavoriteMeal | undefined> {
  const db = await getDb();
  return db.get(STORE, id);
}

/** All saved favorites, most recently saved first. */
export async function getAllFavorites(): Promise<FavoriteMeal[]> {
  const db = await getDb();
  const all = await db.getAllFromIndex(STORE, "by-savedAt");
  return all.reverse();
}

/** Whether a meal is currently favorited. */
export async function isFavorite(id: string): Promise<boolean> {
  return (await getFavorite(id)) !== undefined;
}
