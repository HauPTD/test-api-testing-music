const errorResponse = (res, status, code, message, details) =>
  res.status(status).json({
    error: {
      code,
      message,
      details: details || undefined,
    },
  });

module.exports = { errorResponse };
