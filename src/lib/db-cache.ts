import { unstable_cache } from "next/cache";

const memoryCache = new Map<string, { at: number; value: unknown }>();
const DEV_TTL_MS = 30_000;

export async function withDataCache<T>(
  key: string,
  revalidate: number,
  fn: () => Promise<T>,
): Promise<T> {
  if (process.env.NODE_ENV !== "production") {
    const hit = memoryCache.get(key);
    if (hit && Date.now() - hit.at < DEV_TTL_MS) {
      return hit.value as T;
    }

    const value = await fn();
    memoryCache.set(key, { at: Date.now(), value });
    return value;
  }

  const run = unstable_cache(fn, [key], {
    revalidate,
    tags: [key.split(":")[0] ?? key, key],
  });

  return run();
}

export function clearDevDataCache(prefix?: string) {
  if (!prefix) {
    memoryCache.clear();
    return;
  }

  for (const key of memoryCache.keys()) {
    if (key.startsWith(prefix)) {
      memoryCache.delete(key);
    }
  }
}
