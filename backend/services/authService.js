import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { RefreshSession } from '../models/RefreshSession.js';
import { ApiError } from '../utils/ApiError.js';
import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
  verifyRefreshToken,
} from '../utils/tokens.js';
import {
  sendPasswordResetEmail,
  sendVerificationEmail,
} from './emailService.js';

const googleClient = env.GOOGLE_CLIENT_ID
  ? new OAuth2Client(env.GOOGLE_CLIENT_ID)
  : null;

const EMAIL_VERIFY_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000; // 1 hour

const generateRawToken = () => crypto.randomBytes(32).toString('hex');

const createAuthSession = async (user) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  const tokenHash = hashToken(refreshToken);
  const expiresAt = new Date(Date.now() + env.REFRESH_COOKIE_MAX_AGE_MS);

  await RefreshSession.create({
    userId: user._id,
    tokenHash,
    expiresAt,
  });

  return { accessToken, refreshToken };
};

export const registerUser = async ({ name, email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const verificationToken = generateRawToken();
  const verificationTokenHash = hashToken(verificationToken);

  // Always force role: 'user' and require email verification for manual registration
  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    role: 'user',
    authProvider: 'local',
    isActive: true,
    isEmailVerified: false,
    emailVerificationTokenHash: verificationTokenHash,
    emailVerificationExpiresAt: new Date(Date.now() + EMAIL_VERIFY_TTL_MS),
  });

  try {
    await sendVerificationEmail({
      to: user.email,
      name: user.name,
      token: verificationToken,
    });
  } catch (err) {
    // Roll back user creation if email delivery fails so they can retry cleanly
    await User.findByIdAndDelete(user._id);
    console.error('[Email Error - Verification]', err.message);
    throw new ApiError(
      502,
      'Could not send verification email right now. Please try again shortly.'
    );
  }

  return {
    requiresVerification: true,
    email: user.email,
    message: 'Account created! Please check your email to verify your account before signing in.',
  };
};

export const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.password) {
    throw new ApiError(
      400,
      'This account uses Google Sign-In. Please continue with Google.'
    );
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (user.authProvider === 'local' && !user.isEmailVerified) {
    throw new ApiError(
      403,
      'Please verify your email address before signing in.',
      [{ code: 'EMAIL_NOT_VERIFIED', email: user.email }]
    );
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact an administrator.');
  }

  const tokens = await createAuthSession(user);
  const safeUser = user.toJSON();
  return { user: safeUser, ...tokens };
};

export const authenticateWithGoogle = async (credential) => {
  if (!googleClient || !env.GOOGLE_CLIENT_ID) {
    throw new ApiError(503, 'Google sign-in is currently unavailable.');
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch (_err) {
    throw new ApiError(401, 'Google sign-in could not be verified. Please try again.');
  }

  if (!payload?.email || !payload.email_verified) {
    throw new ApiError(401, 'Google account email is not verified.');
  }

  const normalizedEmail = payload.email.toLowerCase().trim();
  const googleId = payload.sub;
  const name = payload.name || normalizedEmail.split('@')[0];
  const picture = payload.picture || '';

  let user = await User.findOne({
    $or: [{ googleId }, { email: normalizedEmail }],
  });

  if (user) {
    if (!user.isActive) {
      throw new ApiError(403, 'Your account has been deactivated. Contact an administrator.');
    }

    // Google already verified this email — never block OAuth users with manual verification
    let updated = false;
    if (!user.googleId) {
      user.googleId = googleId;
      updated = true;
    }
    if (!user.isEmailVerified) {
      user.isEmailVerified = true;
      user.emailVerificationTokenHash = null;
      user.emailVerificationExpiresAt = null;
      updated = true;
    }
    if (!user.profileImage && picture) {
      user.profileImage = picture;
      updated = true;
    }
    if (updated) {
      await user.save();
    }
  } else {
    // Always assign role: 'user' and mark email verified on Google registration
    user = await User.create({
      name,
      email: normalizedEmail,
      profileImage: picture,
      role: 'user',
      authProvider: 'google',
      googleId,
      isActive: true,
      isEmailVerified: true,
    });
  }

  const tokens = await createAuthSession(user);
  return { user: user.toJSON(), ...tokens };
};

export const verifyEmailToken = async (rawToken) => {
  const tokenHash = hashToken(rawToken);
  const user = await User.findOne({
    emailVerificationTokenHash: tokenHash,
    emailVerificationExpiresAt: { $gt: new Date() },
  }).select('+emailVerificationTokenHash +emailVerificationExpiresAt');

  if (!user) {
    throw new ApiError(400, 'Invalid or expired verification link. Please request a new one.');
  }

  user.isEmailVerified = true;
  user.emailVerificationTokenHash = null;
  user.emailVerificationExpiresAt = null;
  await user.save();

  return {
    message: 'Email verified successfully! You can now sign in to your account.',
    email: user.email,
  };
};

export const resendVerificationEmail = async (email) => {
  const normalizedEmail = email.toLowerCase().trim();
  const genericMessage =
    'If an unverified account exists with that email, a new verification link has been sent.';

  const user = await User.findOne({ email: normalizedEmail });
  // Only send for manual (local) unverified accounts — skip OAuth & already verified accounts
  if (!user || user.authProvider !== 'local' || user.isEmailVerified) {
    return { message: genericMessage };
  }

  const verificationToken = generateRawToken();
  user.emailVerificationTokenHash = hashToken(verificationToken);
  user.emailVerificationExpiresAt = new Date(Date.now() + EMAIL_VERIFY_TTL_MS);
  await user.save();

  await sendVerificationEmail({
    to: user.email,
    name: user.name,
    token: verificationToken,
  });

  return { message: genericMessage };
};

export const requestPasswordReset = async (email) => {
  const normalizedEmail = email.toLowerCase().trim();
  const genericMessage =
    'If a password-based account exists with that email, a password reset link has been sent.';

  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  // Do NOT send password reset emails for Google OAuth accounts without a manual password
  if (!user || !user.password || user.authProvider === 'google') {
    return { message: genericMessage };
  }

  const resetToken = generateRawToken();
  user.passwordResetTokenHash = hashToken(resetToken);
  user.passwordResetExpiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MS);
  await user.save();

  await sendPasswordResetEmail({
    to: user.email,
    name: user.name,
    token: resetToken,
  });

  return { message: genericMessage };
};

export const resetPasswordWithToken = async (rawToken, newPassword) => {
  const tokenHash = hashToken(rawToken);
  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
  }).select('+password +passwordResetTokenHash +passwordResetExpiresAt');

  if (!user || user.authProvider === 'google') {
    throw new ApiError(400, 'Invalid or expired password reset link. Please request a new one.');
  }

  user.password = newPassword;
  user.passwordResetTokenHash = null;
  user.passwordResetExpiresAt = null;
  // Resetting via email link also proves email ownership
  user.isEmailVerified = true;
  user.emailVerificationTokenHash = null;
  user.emailVerificationExpiresAt = null;
  await user.save();

  // Revoke all active refresh sessions for security
  await RefreshSession.deleteMany({ userId: user._id });

  return {
    message: 'Password reset successfully! Please sign in with your new password.',
  };
};

export const rotateRefreshToken = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) {
    throw new ApiError(401, 'Your session has expired. Please sign in again.');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(incomingRefreshToken);
  } catch (_err) {
    throw new ApiError(401, 'Your session has expired. Please sign in again.');
  }

  if (decoded.type !== 'refresh' || !decoded.sub) {
    throw new ApiError(401, 'Invalid session. Please sign in again.');
  }

  const incomingHash = hashToken(incomingRefreshToken);
  const existingSession = await RefreshSession.findOneAndDelete({
    tokenHash: incomingHash,
    userId: decoded.sub,
  });

  if (!existingSession || existingSession.expiresAt < new Date()) {
    throw new ApiError(401, 'Session expired or revoked. Please sign in again.');
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new ApiError(401, 'User account no longer exists.');
  }

  if (!user.isActive) {
    await RefreshSession.deleteMany({ userId: user._id });
    throw new ApiError(403, 'Your account has been deactivated. Contact an administrator.');
  }

  const tokens = await createAuthSession(user);
  return { user: user.toJSON(), ...tokens };
};

export const logoutSession = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) return;
  const incomingHash = hashToken(incomingRefreshToken);
  await RefreshSession.deleteOne({ tokenHash: incomingHash });
};
