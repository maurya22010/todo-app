import { asyncHandler } from '../utils/asyncHandler.js';
import {
  clearAuthCookies,
  REFRESH_COOKIE_NAME,
  setAuthCookies,
} from '../utils/tokens.js';
import * as authService from '../services/authService.js';

export const register = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body);
  res.status(201).json({
    success: true,
    message: result.message,
    data: {
      requiresVerification: result.requiresVerification,
      email: result.email,
    },
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const result = await authService.verifyEmailToken(req.body.token);
  res.status(200).json({
    success: true,
    message: result.message,
    data: { email: result.email },
  });
});

export const resendVerification = asyncHandler(async (req, res) => {
  const result = await authService.resendVerificationEmail(req.body.email);
  res.status(200).json({
    success: true,
    message: result.message,
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.requestPasswordReset(req.body.email);
  res.status(200).json({
    success: true,
    message: result.message,
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPasswordWithToken(
    req.body.token,
    req.body.password
  );
  clearAuthCookies(res);
  res.status(200).json({
    success: true,
    message: result.message,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.loginUser(req.body);
  setAuthCookies(res, accessToken, refreshToken);
  res.status(200).json({
    success: true,
    message: 'Signed in successfully.',
    data: { user },
  });
});

export const googleAuth = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } =
    await authService.authenticateWithGoogle(req.body.credential);
  setAuthCookies(res, accessToken, refreshToken);
  res.status(200).json({
    success: true,
    message: 'Signed in with Google successfully.',
    data: { user },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
  try {
    const { user, accessToken, refreshToken } =
      await authService.rotateRefreshToken(incomingRefreshToken);
    setAuthCookies(res, accessToken, refreshToken);
    res.status(200).json({
      success: true,
      message: 'Session updated.',
      data: { user },
    });
  } catch (err) {
    clearAuthCookies(res);
    throw err;
  }
});

export const logout = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
  await authService.logoutSession(incomingRefreshToken);
  clearAuthCookies(res);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: { user: req.user },
  });
});
