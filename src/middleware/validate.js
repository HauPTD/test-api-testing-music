const validate = (schemas) => (req, res, next) => {
  const options = { abortEarly: false, allowUnknown: false };

  if (schemas.params) {
    const { error } = schemas.params.validate(req.params, options);
    if (error) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid path parameters",
          details: error.details.map((detail) => detail.message),
        },
      });
    }
  }

  if (schemas.query) {
    const { error } = schemas.query.validate(req.query, options);
    if (error) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid query parameters",
          details: error.details.map((detail) => detail.message),
        },
      });
    }
  }

  if (schemas.body) {
    const { error } = schemas.body.validate(req.body, options);
    if (error) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid request body",
          details: error.details.map((detail) => detail.message),
        },
      });
    }
  }

  return next();
};

module.exports = { validate };
