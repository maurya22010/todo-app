import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, Mail, MailCheck, User } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { GoogleAuthButton } from '../../components/common/GoogleAuthButton';
import { useAuthStore } from '../../store/useAuthStore';
import { authService } from '../../services/authService';
import { registerSchema } from '../../utils/schemas';
import { getErrorMessage } from '../../utils/helpers';

export const RegisterPage = () => {
  const registerUser = useAuthStore((s) => s.register);
  const [showPassword, setShowPassword] = useState(false);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState('');
  const [resending, setResending] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async (values) => {
    try {
      const res = await registerUser(values);
      setPendingVerificationEmail(res?.data?.email || values.email);
      toast.success(res.message || 'Verification email sent! Please check your inbox.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Registration failed.'));
    }
  };

  const handleResend = async () => {
    if (!pendingVerificationEmail) return;
    setResending(true);
    try {
      const res = await authService.resendVerification(pendingVerificationEmail);
      toast.success(res.message || 'Verification email resent!');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not resend verification email.'));
    } finally {
      setResending(false);
    }
  };

  if (pendingVerificationEmail) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-7 text-center shadow-soft sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <MailCheck className="h-7 w-7" />
        </div>
        <h2 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
          Check your email
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          We sent a verification link to{' '}
          <span className="font-semibold text-slate-900">
            {pendingVerificationEmail}
          </span>
          . Click the link to activate your account before signing in.
        </p>

        <div className="mt-6 space-y-3">
          <Button
            variant="secondary"
            className="w-full"
            loading={resending}
            onClick={handleResend}
          >
            Resend verification email
          </Button>
          <Link to="/login" className="block">
            <Button className="w-full">Back to Sign in</Button>
          </Link>
        </div>

        <p className="mt-5 text-xs text-slate-400">
          Don&apos;t see it? Check your spam or promotions folder.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-soft sm:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Create your account
        </h2>
        <p className="mt-1.5 text-sm text-slate-500">
          We&apos;ll send a quick confirmation link to your email.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Full name"
          placeholder="Alex Morgan"
          leftIcon={User}
          error={errors.name?.message}
          autoComplete="name"
          {...register('name')}
        />

        <Input
          label="Email address"
          type="email"
          placeholder="you@example.com"
          leftIcon={Mail}
          error={errors.email?.message}
          autoComplete="email"
          {...register('email')}
        />

        <Input
          label="Password"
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
          label="Confirm password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Re-enter your password"
          leftIcon={Lock}
          error={errors.confirmPassword?.message}
          autoComplete="new-password"
          {...register('confirmPassword')}
        />

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Create account
        </Button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-3 font-medium text-slate-400">
            or continue with
          </span>
        </div>
      </div>

      <GoogleAuthButton mode="signup" />

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-brand-600 hover:text-brand-700"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
};
