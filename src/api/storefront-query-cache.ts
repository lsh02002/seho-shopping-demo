import type { StorefrontCategory, StorefrontProduct } from "../types/types";

const PRODUCT_CACHE_TTL = 30_000;
const CATEGORY_CACHE_TTL = 5 * 60_000;

type CacheEntry<T> = {
  data: Promise<T>;
  expiresAt: number;
};

export type StorefrontProductQuery = {
  categoryId?: number | null;
  sort?: "LATEST" | "PRICE_ASC" | "PRICE_DESC" | "NAME_ASC";
  limit?: number;
  showSoldOut?: boolean;
};

const productCache = new Map<string, CacheEntry<StorefrontProduct[]>>();

const categoryCache = new Map<number, CacheEntry<StorefrontCategory[]>>();

function createProductCacheKey(storeId: number, query: StorefrontProductQuery) {
  return JSON.stringify({
    storeId,
    categoryId: query.categoryId ?? null,
    sort: query.sort ?? "LATEST",
    limit: query.limit ?? 8,
    showSoldOut: query.showSoldOut ?? true,
  });
}

export function getCachedProducts(
  storeId: number,
  query: StorefrontProductQuery,
  loader: () => Promise<StorefrontProduct[]>,
): Promise<StorefrontProduct[]> {
  const key = createProductCacheKey(storeId, query);
  const now = Date.now();

  const cached = productCache.get(key);

  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  if (cached) {
    productCache.delete(key);
  }

  const data = loader().catch((error) => {
    productCache.delete(key);
    throw error;
  });

  productCache.set(key, {
    data,
    expiresAt: now + PRODUCT_CACHE_TTL,
  });

  return data;
}

export function getCachedCategories(
  storeId: number,
  loader: () => Promise<StorefrontCategory[]>,
): Promise<StorefrontCategory[]> {
  const now = Date.now();
  const cached = categoryCache.get(storeId);

  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  if (cached) {
    categoryCache.delete(storeId);
  }

  const data = loader().catch((error) => {
    categoryCache.delete(storeId);
    throw error;
  });

  categoryCache.set(storeId, {
    data,
    expiresAt: now + CATEGORY_CACHE_TTL,
  });

  return data;
}

export function clearProductCache() {
  productCache.clear();
}

export function clearProductCacheByStore(storeId: number) {
  const prefix = `{"storeId":${storeId},`;

  for (const key of productCache.keys()) {
    if (key.startsWith(prefix)) {
      productCache.delete(key);
    }
  }
}

export function clearCategoryCache() {
  categoryCache.clear();
}

export function clearCategoryCacheByStore(storeId: number) {
  categoryCache.delete(storeId);
}
