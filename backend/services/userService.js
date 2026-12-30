import { User } from '../models/User.js';
import { RefreshSession } from '../models/RefreshSession.js';
import { ApiError } from '../utils/ApiError.js';
import { safeDeleteUploadedFile } from '../utils/sanitize.js';

export const getUserProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return user;
};

export const updateUserProfile = async (userId, { name, email, bio, phone }) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const normalizedEmail = email.toLowerCase().trim();
  if (normalizedEmail !== user.email) {
    const emailTaken = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: userId },
    });
    if (emailTaken) {
      throw new ApiError(409, 'This email address is already in use.');
    }
    user.email = normalizedEmail;
  }

  user.name = name;
  user.bio = bio ?? '';
  user.phone = phone ?? '';
  await user.save();

  return user;
};

export const updateUserProfileImage = async (userId, { file, removeImage }) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (removeImage) {
    safeDeleteUploadedFile(user.profileImage);
    user.profileImage = '';
    await user.save();
    return user;
  }

  if (!file) {
    throw new ApiError(400, 'Please select an image file to upload.');
  }

  safeDeleteUploadedFile(user.profileImage);
  user.profileImage = `/uploads/${file.filename}`;
  await user.save();

  return user;
};

export const changeUserPassword = async (
  userId,
  { currentPassword, newPassword }
) => {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (user.password) {
    if (!currentPassword) {
      throw new ApiError(400, 'Current password is required.');
    }
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new ApiError(400, 'Current password is incorrect.');
    }
  }

  user.password = newPassword;
  await user.save();

  // Invalidate existing refresh sessions for security except current one handled if needed
  await RefreshSession.deleteMany({ userId: user._id });

  return { message: 'Password updated successfully.' };
};
