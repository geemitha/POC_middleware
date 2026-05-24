export function errorHandler(error, req, res, next) {
  console.error("Error:", error.message);

  res.status(error.statusCode || 500).json({
    error: error.message || "Internal server error"
  });
}