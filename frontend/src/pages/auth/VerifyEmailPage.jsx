import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { authService } from '../../services/authService';
import { Button } from '../../components/ui/Button';
import { getErrorMessage } from '../../utils/helpers';

export const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const hasRunRef = useRef(false);

  const [status, setStatus] = useState(token ? 'verifying' : 'error');
  const [message, setMessage] = useState(
    token
      ? 'Confirming your email address...'
      : 'This confirmation link looks incomplete. Please open the full link from your email.'
  );

  useEffect(() => {
    if (!token || hasRunRef.current) return;
    hasRunRef.current = true;

    const verify = async () => {
      try {
        const res = await authService.verifyEmail(token);
        setStatus('success');
        setMessage(res.message || 'Your email has been verified!');
        toast.success('Email verified! You can now sign in.');
      } catch (err) {
        setStatus('error');
        setMessage(
          getErrorMessage(err, 'Verification link is invalid or has expired.')
        );
      }
    };
    verify();
  }, [token]);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-7 text-center shadow-soft sm:p-8">
      {status === 'verifying' && (
        <>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Loader2 className="h-7 w-7 animate-spin" />
          </div>
          <h2 className="mt-5 text-2xl font-bold text-slate-900">
            Verifying email...
          </h2>
          <p className="mt-2 text-sm text-slate-500">{message}</p>
        </>
      )}

      {status === 'success' && (
        <>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h2 className="mt-5 text-2xl font-bold text-slate-900">
            Email verified!
          </h2>
          <p className="mt-2 text-sm text-slate-500">{message}</p>
          <Link to="/login" className="mt-6 block">
            <Button size="lg" className="w-full">
              Continue to Sign in
            </Button>
          </Link>
        </>
      )}

      {status === 'error' && (
        <>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <XCircle className="h-7 w-7" />
          </div>
          <h2 className="mt-5 text-2xl font-bold text-slate-900">
            Verification failed
          </h2>
          <p className="mt-2 text-sm text-slate-500">{message}</p>
          <div className="mt-6 space-y-2.5">
            <Link to="/login" className="block">
              <Button size="lg" className="w-full">
                Back to Sign in
              </Button>
            </Link>
            <Link to="/register" className="block">
              <Button variant="secondary" className="w-full">
                Create a new account
              </Button>
            </Link>
          </div>
        </>
      )}
    </div>
  );
};
