import { useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, KeyRound, Mail, Trash2, Upload, User } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { userService } from '../../services/userService';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { PhoneInput } from '../ui/PhoneInput';
import { Textarea } from '../ui/FormFields';
import { RoleBadge } from '../ui/Badges';
import { changePasswordSchema, profileSchema } from '../../utils/schemas';
import { formatDate, getErrorMessage } from '../../utils/helpers';

export const ProfileSettingsView = ({ heading = 'Profile Settings', subtitle }) => {
  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const {
    register: registerProfile,
    control: profileControl,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    formState: { errors: profileErrors, isSubmitting: savingProfile },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      bio: user?.bio || '',
      phone: user?.phone || '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors, isSubmitting: savingPassword },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (user) {
      resetProfile({
        name: user.name || '',
        email: user.email || '',
        bio: user.bio || '',
        phone: user.phone || '',
      });
    }
  }, [user, resetProfile]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowed.includes(file.type)) {
      toast.error('Only JPG, PNG, WEBP, and GIF images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5MB.');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleUploadImage = async () => {
    if (!selectedFile) return;
    setUploadingImage(true);
    try {
      const updated = await userService.uploadProfileImage(selectedFile);
      updateUser(updated);
      setSelectedFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      toast.success('Profile image updated!');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to upload image.'));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCancelPreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemoveImage = async () => {
    setUploadingImage(true);
    try {
      const updated = await userService.removeProfileImage();
      updateUser(updated);
      handleCancelPreview();
      toast.success('Profile image removed.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to remove image.'));
    } finally {
      setUploadingImage(false);
    }
  };

  const onSaveProfile = async (values) => {
    try {
      const updated = await userService.updateProfile(values);
      updateUser(updated);
      toast.success('Profile details updated.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update profile.'));
    }
  };

  const onChangePassword = async (values) => {
    try {
      const res = await userService.changePassword(values);
      toast.success(res.message || 'Password updated. Please sign in again.');
      resetPassword();
      await logout();
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to change password.'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          {heading}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {subtitle || 'Manage your account details, profile photo, and security settings.'}
        </p>
      </div>

      {/* Profile Image Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft">
        <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <div className="relative">
            <Avatar
              src={previewUrl || user?.profileImage}
              name={user?.name}
              size="xl"
              className="ring-4 ring-slate-100"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-white shadow-md hover:bg-brand-700"
              title="Choose new photo"
            >
              <Camera className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-lg font-semibold text-slate-900">{user?.name}</h2>
              <RoleBadge role={user?.role} />
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {user?.authProvider === 'google' ? 'Google account' : 'Email & password'}
              </span>
            </div>
            <p className="text-sm text-slate-500">
              {user?.email} &middot; Member since {formatDate(user?.createdAt)}
            </p>
            <p className="text-xs text-slate-400">
              Supports JPG, PNG, WEBP, or GIF up to 5MB.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleFileChange}
            />

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImage}
              >
                <Camera className="h-4 w-4" />
                {user?.profileImage ? 'Replace Photo' : 'Choose Photo'}
              </Button>

              {selectedFile && (
                <>
                  <Button size="sm" onClick={handleUploadImage} loading={uploadingImage}>
                    <Upload className="h-4 w-4" />
                    Upload Preview
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCancelPreview}
                    disabled={uploadingImage}
                  >
                    Cancel
                  </Button>
                </>
              )}

              {!selectedFile && user?.profileImage && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  onClick={handleRemoveImage}
                  loading={uploadingImage}
                >
                  <Trash2 className="h-4 w-4" />
                  Remove
                </Button>
              )}
            </div>
            {selectedFile && (
              <p className="text-xs font-medium text-brand-600">
                Previewing: {selectedFile.name} &mdash; click &quot;Upload Preview&quot; to save.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Personal info */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft">
          <h3 className="text-base font-semibold text-slate-900">
            Personal Information
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Update your display name, email address, and bio.
          </p>

          <form onSubmit={handleProfileSubmit(onSaveProfile)} className="mt-5 space-y-4">
            <Input
              label="Full name"
              leftIcon={User}
              error={profileErrors.name?.message}
              {...registerProfile('name')}
            />
            <Input
              label="Email address"
              type="email"
              leftIcon={Mail}
              error={profileErrors.email?.message}
              {...registerProfile('email')}
            />
            <Controller
              name="phone"
              control={profileControl}
              render={({ field }) => (
                <PhoneInput
                  id="profile-phone"
                  label="Phone number"
                  value={field.value}
                  onChange={field.onChange}
                  error={profileErrors.phone?.message}
                />
              )}
            />
            <Textarea
              label="Bio"
              rows={3}
              placeholder="A short note about yourself..."
              error={profileErrors.bio?.message}
              {...registerProfile('bio')}
            />
            <Button type="submit" loading={savingProfile}>
              Save Profile Changes
            </Button>
          </form>
        </div>

        {/* Change password */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-brand-600" />
            <h3 className="text-base font-semibold text-slate-900">
              Change Password
            </h3>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {user?.authProvider === 'google'
              ? 'You can also create a password below if you want to sign in with your email.'
              : 'For your safety, changing your password will sign you out on other devices.'}
          </p>

          <form onSubmit={handlePasswordSubmit(onChangePassword)} className="mt-5 space-y-4">
            <Input
              label="Current password"
              type="password"
              placeholder={
                user?.authProvider === 'google'
                  ? 'Leave blank if not set yet'
                  : 'Enter current password'
              }
              error={passwordErrors.currentPassword?.message}
              {...registerPassword('currentPassword')}
            />
            <Input
              label="New password"
              type="password"
              placeholder="Minimum 6 characters"
              error={passwordErrors.newPassword?.message}
              {...registerPassword('newPassword')}
            />
            <Input
              label="Confirm new password"
              type="password"
              placeholder="Re-enter new password"
              error={passwordErrors.confirmPassword?.message}
              {...registerPassword('confirmPassword')}
            />
            <Button type="submit" variant="secondary" loading={savingPassword}>
              Update Password
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};
