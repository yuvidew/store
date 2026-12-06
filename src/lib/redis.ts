import { Redis } from "@upstash/redis";

// Single shared redis client, read URL/token from env.
export const redis = Redis.fromEnv();