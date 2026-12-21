const redis = require("redis");

const redisClient = redis.createClient({
    username: process.env.REDIS_USERNAME || "default",
    password: process.env.REDIS_PASS,
    socket: {
        host: process.env.REDIS_HOST,
        port: Number(process.env.REDIS_PORT),
        // retry with backoff, capped at 30s, instead of spamming errors
        reconnectStrategy: (retries) => Math.min(retries * 1000, 30000),
    },
});

let lastLogged = 0;
redisClient.on("error", (err) => {
    // log at most once a minute
    if (Date.now() - lastLogged > 60000) {
        lastLogged = Date.now();
        console.log("Redis Client Error:", err.message);
    }
});

module.exports = redisClient;
