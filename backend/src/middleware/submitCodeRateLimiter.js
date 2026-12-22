const redisClient = require("../config/redis");

const submitCodeRateLimiter = async (req, res, next) => {
    const userId = req.result._id;

    const cooldownKey = `submit_cooldown:${userId}`;
    const minuteLimitKey = `submit_limit:${userId}`;

    // If Redis is unavailable, skip rate limiting instead of blocking users
    if (!redisClient.isReady) return next();

    try {
        // 1. 10-second cooldown
        const cooldown = await redisClient.set(cooldownKey, "1", {
            EX: 5,
            NX: true
        });

        if (cooldown === null) {
            return res.status(429).json({
                error: "Please wait 5 seconds before submitting again."
            });
        }

        // 2. Max 10 submissions per minute
        const count = await redisClient.incr(minuteLimitKey);

        if (count === 1) {
            await redisClient.expire(minuteLimitKey, 60);
        }

        if (count > 10) {
            // Remove cooldown so the user doesn't lose 10 seconds
            // when they were already blocked by the minute limit.
            await redisClient.del(cooldownKey);

            return res.status(429).json({
                error: "Rate limit exceeded. Maximum 10 submissions per minute."
            });
        }

        next();

    } catch (err) {
        console.error("Rate limiter error:", err);

        return res.status(500).json({
            error: "Internal server error."
        });
    }
};

module.exports = submitCodeRateLimiter;