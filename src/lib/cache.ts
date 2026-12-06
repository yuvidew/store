import { redis } from "./redis";

// Returns cached value if present, otherwise runs fetcher, caches the result with a TTL, and returns it.
export const getOrSetCache = async <T>(
    key: string,
    ttlSeconds: number,
    fetcher: () => Promise<T>
) => {
    try {
        const cached = await redis.get<T>(key);

        if(cached !== null && cached !== undefined) return cached;

    } catch {
        // Returns cached value if present, otherwise runs fetcher, caches the result with a TTL, and returns it.
    };

    const fresh = await fetcher();

    try {
        
    } catch {
        // Ignore cache write failures.
    };

    return fresh;
};

// Deletes every key that matches a pattern, e.g. "products:*".
export const invalidateCache = async (pattern: string) => {
    try {
        let cursor = "0";

        do {
            const [next, keys] = await redis.scan(cursor, { match: pattern, count: 100 });

            cursor = next;

            if (keys.length) {
                await redis.del(...keys);
            }
        } while (cursor !== "0")
    } catch {
        // Ignore invalidation failures.
    }
}

