const mongoose = require("mongoose");
const dns = require("node:dns").promises;
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

function debugLog({ runId, hypothesisId, location, message, data }) {
  // #region agent log
  try {
    const payload = { sessionId: "0d24b2", runId, hypothesisId, location, message, data, timestamp: Date.now() };
    const body = JSON.stringify(payload);
    const req = http.request(
      "http://127.0.0.1:7479/ingest/e6c013f2-8ddd-40cf-bbea-8363b3ebfc6a",
      { method: "POST", headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "0d24b2" } },
      () => {}
    );
    req.on("error", () => {});
    req.end(body);
    // Fallback: also write locally so we always have evidence.
    try {
      const line = body + "\n";
      const candidates = [
        path.resolve(process.cwd(), "debug-0d24b2.log"),
        path.resolve(process.cwd(), ".cursor", "debug-0d24b2.log"),
      ];
      for (const p of candidates) {
        try {
          fs.mkdirSync(path.dirname(p), { recursive: true });
          fs.appendFileSync(p, line, "utf8");
          break;
        } catch {}
      }
    } catch {}
  } catch {}
  // #endregion
}

const connectDB = async () => {
  try {
    // If Mongo is down, don't buffer queries (fail fast instead of hanging).
    mongoose.set("bufferCommands", false);

    // ✨ FIX: Use the MONGO_URI from your .env file
    const connectionString = process.env.MONGO_URI;

    if (!connectionString) {
      throw new Error("MONGO_URI is not defined in the .env file.");
    }

    // --- DEBUG: distinguish DNS vs network vs auth issues ---
    // H1: DNS SRV lookup is timing out / blocked
    // H2: DNS resolves but TCP connection to Atlas is blocked (firewall) or Atlas IP allowlist
    // H3: URI is malformed / cluster name wrong / not an SRV URI
    const host = (() => {
      try {
        // mongodb+srv://user:pass@HOST/db?...
        return new URL(connectionString).hostname;
      } catch {
        return null;
      }
    })();

    debugLog({
      runId: "pre-fix",
      hypothesisId: "H3",
      location: "backend/src/config/db.js:connectDB",
      message: "Mongo connectDB starting",
      data: {
        hasMongoUri: Boolean(connectionString),
        uriScheme: String(connectionString).split("://")[0],
        host,
      },
    });

    if (host && String(connectionString).startsWith("mongodb+srv://")) {
      try {
        const srvName = `_mongodb._tcp.${host}`;
        const srv = await dns.resolveSrv(srvName);
        debugLog({
          runId: "pre-fix",
          hypothesisId: "H1",
          location: "backend/src/config/db.js:resolveSrv",
          message: "DNS SRV resolved",
          data: { srvName, srvCount: srv?.length ?? 0, firstTarget: srv?.[0]?.name },
        });
      } catch (e) {
        debugLog({
          runId: "pre-fix",
          hypothesisId: "H1",
          location: "backend/src/config/db.js:resolveSrv",
          message: "DNS SRV resolve failed",
          data: { errorName: e?.name, errorCode: e?.code, errorMessage: e?.message },
        });
      }
    }

    await mongoose.connect(connectionString);
    
    console.log("✅ MongoDB connected");
    debugLog({
      runId: "pre-fix",
      hypothesisId: "H2",
      location: "backend/src/config/db.js:mongoose.connect",
      message: "Mongoose connected",
      data: { readyState: mongoose.connection.readyState },
    });
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    debugLog({
      runId: "pre-fix",
      hypothesisId: "H2",
      location: "backend/src/config/db.js:catch",
      message: "Mongo connection failed",
      data: { errorName: error?.name, errorCode: error?.code, errorMessage: error?.message },
    });
    // Fail-open for local/dev: keep API up even if DB is down.
    // Routes that require DB will error at query time.
    return;
  }
};

module.exports = connectDB;