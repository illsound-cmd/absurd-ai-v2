import objectsDbJson from '../data/objectsDb.json';
import type { ObjectCategory, RawObjectDb, ReadyMadeObject } from '../types/absurd';
import { pickFrom } from './prng';

const RAW_DB = objectsDbJson as unknown as RawObjectDb;

const categoryCounts = new Array<number>(RAW_DB.categories.length).fill(0);
for (const item of RAW_DB.items) {
  const catIdx = item[2];
  if (catIdx >= 0 && catIdx < categoryCounts.length) {
    categoryCounts[catIdx]++;
  }
}

export const OBJECT_CATEGORIES: ObjectCategory[] = RAW_DB.categories.map((cat, index) => ({
  id: cat.id,
  en: cat.en,
  ru: cat.ru,
  index,
  count: categoryCounts[index] ?? 0,
}));

export const READY_MADE_OBJECTS: ReadyMadeObject[] = RAW_DB.items.map(([en, ru, catIdx]) => {
  const cat = OBJECT_CATEGORIES[catIdx] ?? OBJECT_CATEGORIES[0];
  return {
    name: en,
    ru,
    enLower: en.toLowerCase(),
    ruLower: ru.toLowerCase(),
    catIdx,
    catId: cat.id,
    category: cat.en,
    categoryRu: cat.ru,
  };
});

export function getPool(catId?: string): ReadyMadeObject[] {
  if (!catId || catId === 'all') return READY_MADE_OBJECTS;
  return READY_MADE_OBJECTS.filter((obj) => obj.catId === catId);
}

export function searchObjects(query?: string, catId?: string, limit = 80): ReadyMadeObject[] {
  const pool = getPool(catId);
  const q = (query ?? '').trim().toLowerCase();
  if (!q) return pool.slice(0, limit);

  const starts: ReadyMadeObject[] = [];
  const contains: ReadyMadeObject[] = [];
  for (const obj of pool) {
    if (obj.enLower.startsWith(q) || obj.ruLower.startsWith(q)) {
      starts.push(obj);
    } else if (obj.enLower.includes(q) || obj.ruLower.includes(q)) {
      contains.push(obj);
    }
  }
  return [...starts, ...contains].slice(0, limit);
}

export function pickRandomObject(
  catId: string,
  excludeName: string | null | undefined,
  rng: () => number,
): ReadyMadeObject {
  const pool = getPool(catId);
  const fallbackPool = pool.length > 0 ? pool : READY_MADE_OBJECTS;
  const filtered =
    fallbackPool.length > 1 && excludeName
      ? fallbackPool.filter((obj) => obj.name !== excludeName)
      : fallbackPool;
  return pickFrom(filtered.length > 0 ? filtered : fallbackPool, rng);
}

export function findObjectByName(name: string): ReadyMadeObject | undefined {
  const normalized = name.trim().toLowerCase();
  if (!normalized) return undefined;
  return (
    READY_MADE_OBJECTS.find((obj) => obj.enLower === normalized) ??
    READY_MADE_OBJECTS.find((obj) => obj.ruLower === normalized)
  );
}
