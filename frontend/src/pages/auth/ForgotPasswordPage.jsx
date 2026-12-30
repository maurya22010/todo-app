import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Mail, MailCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { authService } from '../../services/authService';
import { forgotPasswordSchema } from '../../utils/schemas';
import { getErrorMessage } from '../../utils/helpers';

export const ForgotPasswordPage = () => {
  const [sentTo, setSentTo] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values) => {
    try {
      const res = await authService.forgotPassword(values.email);
      setSentTo(values.email);
      toast.success(res.message || 'Check your email for a reset link.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not process request.'));
    }
  };

  if (sentTo) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-7 text-center shadow-soft sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <MailCheck className="h-7 w-7" />
        </div>
        <h2 className="mt-5 text-2xl font-bold text-slate-900">
          Reset link sent
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          If <span className="font-semibold text-slate-900">{sentTo}</span> is registered with a password, you&apos;ll receive a password reset link shortly. Accounts created with Google can sign in directly with Google.
        </p>
        <Link to="/login" className="mt-6 block">
          <Button size="lg" className="w-full">
            <ArrowLeft className="h-4 w-4" />
            Back to Sign in
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-7 shadow-soft sm:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Forgot password?
        </h2>
        <p className="mt-1.5 text-sm text-slate-500">
          Enter your email and we&apos;ll send you a link to reset your password.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Email address"
          type="email"
          placeholder="you@example.com"
          leftIcon={Mail}
          error={errors.email?.message}
          autoComplete="email"
          {...register('email')}
        />

        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Send reset link
        </Button>
      </form>

      <div className="mt-6 text-center">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Sign in
        </Link>
      </div>
    </div>
  );
};
