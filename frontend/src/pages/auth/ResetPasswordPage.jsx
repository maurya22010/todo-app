import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Eye, EyeOff, Lock, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authService } from '../../services/authService';
import { resetPasswordSchema } from '../../utils/schemas';
import { getErrorMessage } from '../../utils/helpers';

export const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';
  const [showPassword, setShowPassword] = useState(false);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  if (!token) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-7 text-center shadow-soft sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <XCircle className="h-7 w-7" />
        </div>
        <h2 className="mt-5 text-2xl font-bold text-slate-900">
          Invalid reset link
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          This password reset link is incomplete or expired. Please request a fresh link.
        </p>
        <Link to="/forgot-password" className="mt-6 block">
          <Button size="lg" className="w-full">
            Request new reset link
          </Button>
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-7 text-center shadow-soft sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 className="mt-5 text-2xl font-bold text-slate-900">
          Password updated!
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Your password has been reset successfully. You can now sign in with your new password.
        </p>
        <Button size="lg" className="mt-6 w-full" onClick={() => navigate('/login', { replace: true })}>
          Sign in now
        </Button>
      </div>
    );
  }

  const onSubmit = async (values) => {
    try {
      const res = await authService.resetPassword({
        token,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      setDone(true);
      toast.success(res.message || 'Password reset successfully!');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid or expired reset link.'));
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-soft sm:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Set a new password
        </h2>
        <p className="mt-1.5 text-sm text-slate-500">
          Choose a strong password for your account.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="New password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Minimum 6 characters"
          leftIcon={Lock}
          error={errors.password?.message}
          autoComplete="new-password"
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="text-slate-400 hover:text-slate-600"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
          {...register('password')}
        />

        <Input
          label="Confirm new password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Re-enter your new password"
          leftIcon={Lock}
          error={errors.confirmPassword?.message}
          autoComplete="new-password"
          {...register('confirmPassword')}
        />

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Reset password
        </Button>
      </form>
    </div>
  );
};
