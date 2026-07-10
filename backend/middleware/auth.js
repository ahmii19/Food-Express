const jwt = require('jsonwebtoken');
const ErrorResponse = require('../utils/ErrorResponse');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return next(new ErrorResponse('Not authorized, no token provided', 401));
    }

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return next(new ErrorResponse('User not found, authorization denied', 401));
    }

    req.user = user;
    next();
  } catch (error) {
    return next(new ErrorResponse('Not authorized, token invalid', 401));
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ErrorResponse('Not authorized', 401));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ErrorResponse(`Role '${req.user.role}' is not authorized to access this route`, 403));
    }
    next();
  };
};

const checkBlocked = async (req, res, next) => {
  try {
    if (!req.user) {
      return next(new ErrorResponse('Not authorized', 401));
    }
    if (req.user.isBlocked) {
      return next(new ErrorResponse('Your account has been blocked. Please contact support.', 403));
    }
    next();
  } catch (error) {
    return next(new ErrorResponse('Error checking account status', 500));
  }
};

module.exports = { protect, authorize, checkBlocked };
