require("dotenv").config();

const app = require("./app");
const { initSchema } = require("./db");

const PORT = process.env.PORT || 3000;

async function start() {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not set. Copy .env.example to .env and configure your database.");
    process.exit(1);
  }

  try {
    await initSchema();
    console.log("Database schema ready.");
  } catch (err) {
    console.error("Failed to initialize database:", err.message);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`\nServer running on http://localhost:${PORT}`);
    console.log(`  API root : http://localhost:${PORT}/`);
    console.log(`  Health   : http://localhost:${PORT}/api/health`);
  });
}

start();
