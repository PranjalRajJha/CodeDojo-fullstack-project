require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const main = require("./config/db");
const redisClient = require("./config/redis");
const authRouter = require("./routes/userAuth");
const problemRouter = require("./routes/problemCreation");
const submitRouter = require("./routes/submit");
const aiRouter = require("./routes/Chatbot");
const videoRouter = require("./routes/videoCreator");
const startKeepAlive = require("./utils/keepAlive");

const app = express();
const PORT = process.env.PORT || 3000;

// Comma-separated list of allowed frontend origins, e.g.
// CLIENT_URL=https://my-app.vercel.app,http://localhost:5173
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.set("trust proxy", 1); // Render/Vercel sit in front of us
app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin: (origin, cb) => {
    // allow server-to-server calls (no Origin header) and listed origins
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    return cb(null, false); // browser will block it
  },
  credentials: true,
}));

// Health check, used by Render and by the keep-alive ping
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    redis: redisClient.isReady ? "up" : "down",
    uptime: Math.round(process.uptime()),
  });
});

app.use("/user", authRouter);
app.use("/problem", problemRouter);
app.use("/submission", submitRouter);
app.use("/chatBot", aiRouter);
app.use("/video", videoRouter);

const initializeConnection = async () => {
  try {
    // Redis is optional: if it is down the app still works
    // (rate limiting and the logout blocklist are skipped).
    redisClient.connect().catch((err) => {
      console.error("Redis connect failed, continuing without it:", err.message);
    });

    await main();
    console.log("MongoDB connected");

    app.listen(PORT, () => {
      console.log("server listening at port no: " + PORT);
      startKeepAlive();
    });
  } catch (err) {
    console.error("Startup failed:", err.message);
    process.exit(1);
  }
};
initializeConnection();
