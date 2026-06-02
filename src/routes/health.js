const router = require("express").Router();

router.get("/", (req, res) => {
  res.json({
    success: true,
    message: "API is up and running",
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
