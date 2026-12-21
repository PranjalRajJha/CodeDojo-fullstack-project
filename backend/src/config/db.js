const mongoose = require("mongoose");
const dns = require("dns");

// Some home routers/ISPs (IPv6 DNS) make Node fail SRV lookups for
// mongodb+srv:// URIs with "querySrv ECONNREFUSED". Set DNS_SERVERS=8.8.8.8,1.1.1.1
// in your LOCAL .env to work around it. Leave it unset on Render.
if (process.env.DNS_SERVERS) {
    dns.setServers(process.env.DNS_SERVERS.split(",").map((s) => s.trim()));
}

async function main() {
    if (!process.env.DB_CONNECTION_STR) {
        throw new Error("DB_CONNECTION_STR is not set");
    }
    await mongoose.connect(process.env.DB_CONNECTION_STR, {
        serverSelectionTimeoutMS: 15000,
    });
}

module.exports = main;
