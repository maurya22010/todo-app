import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  ACCESS_COOKIE_NAME,
  verifyAccessToken,
} from '../utils/tokens.js';

export const protect = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.[ACCESS_COOKIE_NAME];

  if (!token) {
    throw new ApiError(401, 'Please sign in to continue.');
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Your session has ended. Please sign in again.');
    }
    throw new ApiError(401, 'Please sign in again to continue.');
  }

  if (decoded.type !== 'access' || !decoded.sub) {
    throw new ApiError(401, 'Please sign in again to continue.');
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new ApiError(401, 'We could not find your account. Please sign in again.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account is currently turned off. Please contact support.');
  }

  req.user = user;
  next();
});

export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Please sign in to continue.'));
  }
  if (!roles.includes(req.user.role)) {
    return next(
      new ApiError(403, 'You do not have access to this section.')
    );
  }
  next();
};
