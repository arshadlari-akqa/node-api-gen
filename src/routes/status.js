const router = require("express").Router();
const { version } = require("../../package.json");

router.get("/", (req, res) => {
  res.json({
    status: "ok",
    message: "The API is operational and accepting requests.",
    version,
    environment: process.env.NODE_ENV || "development",
    uptime: `${Math.floor(process.uptime())} seconds`,
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
