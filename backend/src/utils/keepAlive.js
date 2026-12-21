// Render's free plan sleeps a service after 15 minutes without inbound traffic.
// This pings our own public URL every 10 minutes so it stays awake.
// RENDER_EXTERNAL_URL is set automatically by Render; KEEP_ALIVE_URL overrides it.
const axios = require("axios");

const INTERVAL_MS = 10 * 60 * 1000;

function startKeepAlive() {
    const base = process.env.KEEP_ALIVE_URL || process.env.RENDER_EXTERNAL_URL;
    if (!base) {
        console.log("Keep-alive disabled (no RENDER_EXTERNAL_URL / KEEP_ALIVE_URL)");
        return;
    }
    const url = base.replace(/\/$/, "") + "/health";
    console.log("Keep-alive pinging " + url + " every 10 minutes");

    setInterval(async () => {
        try {
            const res = await axios.get(url, { timeout: 20000 });
            console.log(`Keep-alive ping ok (${res.status})`);
        } catch (err) {
            console.log("Keep-alive ping failed:", err.message);
        }
    }, INTERVAL_MS);
}

module.exports = startKeepAlive;
