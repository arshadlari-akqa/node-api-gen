const express = require("express");
const app = express();

const healthRouter = require("./routes/health");
const statusRouter = require("./routes/status");
const contactRouter = require("./routes/contact");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  res.setHeader("Content-Type", "application/json");
  next();
});

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to the Node + Express API",
    version: "1.0.0",
    endpoints: {
      health: "GET /api/health",
      status: "GET /api/status",
      contact: {
        list: "GET /api/contact",
        submit: "POST /api/contact",
      },
    },
  });
});

app.use("/api/health", healthRouter);
app.use("/api/status", statusRouter);
app.use("/api/contact", contactRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
