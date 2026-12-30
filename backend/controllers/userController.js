import { asyncHandler } from '../utils/asyncHandler.js';
import { clearAuthCookies } from '../utils/tokens.js';
import * as userService from '../services/userService.js';

export const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getUserProfile(req.user._id);
  res.status(200).json({
    success: true,
    data: { user },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateUserProfile(req.user._id, req.body);
  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user },
  });
});

export const updateProfileImage = asyncHandler(async (req, res) => {
  const removeImage = req.body?.removeImage === 'true' || req.body?.removeImage === true;
  const user = await userService.updateUserProfileImage(req.user._id, {
    file: req.file,
    removeImage,
  });
  res.status(200).json({
    success: true,
    message: removeImage ? 'Profile image removed.' : 'Profile image updated.',
    data: { user },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const result = await userService.changeUserPassword(req.user._id, req.body);
  clearAuthCookies(res);
  res.status(200).json({
    success: true,
    message: `${result.message} Please sign in again with your new password.`,
  });
});
