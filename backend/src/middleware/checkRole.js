const { AppError } = require('./errorHandler');

function checkRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Access denied', 403));
    }
    next();
  };
}

module.exports = { checkRole };
