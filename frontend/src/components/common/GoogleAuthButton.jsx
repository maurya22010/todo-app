import { GoogleLogin } from '@react-oauth/google';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { getErrorMessage } from '../../utils/helpers';

export const GoogleAuthButton = ({ mode = 'signin' }) => {
  const googleLogin = useAuthStore((s) => s.googleLogin);
  const navigate = useNavigate();

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  if (!clientId) {
    return null;
  }

  const handleSuccess = async (credentialResponse) => {
    try {
      const user = await googleLogin(credentialResponse.credential);
      toast.success(`Welcome, ${user.name}!`);
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/dashboard', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Google sign-in failed.'));
    }
  };

  return (
    <div className="flex w-full justify-center">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => toast.error('Google sign-in was cancelled or failed.')}
        theme="outline"
        size="large"
        shape="rectangular"
        width="360"
        text={mode === 'signup' ? 'signup_with' : 'signin_with'}
      />
    </div>
  );
};
