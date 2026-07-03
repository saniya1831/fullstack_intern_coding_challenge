class AppError extends Error {
  constructor(message, statusCode = 500, field = null) {
    super(message);
    this.statusCode = statusCode;
    this.field = field;
  }
}

function errorHandler(err, _req, res, _next) {
  if (process.env.NODE_ENV !== 'production') {
    console.error(err);
  } else {
    console.error(`[${err.statusCode || 500}] ${err.message}`);
  }

  if (err.name === 'ValidationError' && err.errors) {
    return res.status(400).json({
      error: { message: 'Validation failed', errors: err.errors },
    });
  }

  if (err instanceof AppError) {
    const body = { error: { message: err.message } };
    if (err.field) body.error.field = err.field;
    return res.status(err.statusCode).json(body);
  }

  if (err.code === 'P2002') {
    const field = err.meta?.target?.[0] || 'field';
    return res.status(409).json({
      error: { field, message: `${field} already exists` },
    });
  }

  return res.status(500).json({
    error: { message: 'Internal server error' },
  });
}

module.exports = { AppError, errorHandler };
