function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    error: {
      message: err.message || "Internal Server Error",
      status,
    },
  });
}

module.exports = errorHandler;
