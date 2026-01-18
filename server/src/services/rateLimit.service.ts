// services/rateLimit.service.ts
import { getCountOfLabReportsInLast24Hours } from "../repositories/labreport.repository";
import { ApiError } from "../utils/apiError";
import { redis } from "../utils/redis.util";

export async function checkUploadRateLimit(userId: string) {
    const key = `upload:user:${userId}`;
    const count = await redis.incr(key);

    if (count === 1) {
        await redis.expire(key, 60);
    }

    if (count > 3) {
        throw new ApiError(429, "Too many uploads");
    }
}

export async function checkUploadRateLimitInLast24Hours(userId: string, limit: number) {
    const countOfLabReportsInLast24Hours = await getCountOfLabReportsInLast24Hours(userId);
    if (countOfLabReportsInLast24Hours >= limit) {
        throw new ApiError(429, "You have exceeded the limit of lab reports per 24 hours.");
    }
}
