import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import * as authApi from '../../api/auth.api';
import { parseError, type AppError } from '../../utils/errorHandler';
import { Button } from '../../components/common/Button';
import { Alert } from '../../components/common/Alert';
import { AuthLayout } from '../../components/common/AuthLayout';

export default function VerifyEmailNoticePage() {
  const { user, logout } = useAuth();
  const [isResending, setIsResending] = useState(false);
  const [resendResult, setResendResult] = useState<{ ok: boolean; message: string } | null>(
    null
  );

  const handleResend = async () => {
    if (!user?.email) return;
    setIsResending(true);
    setResendResult(null);
    try {
      await authApi.resendVerification(user.email);
      setResendResult({ ok: true, message: 'Verification email sent. Please check your inbox.' });
    } catch (err) {
      const appErr: AppError = parseError(err);
      setResendResult({ ok: false, message: appErr.message });
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AuthLayout title="Verify your email" subtitle="One last step before you can sign in">
      <div className="space-y-4 text-center">
        <p className="text-sm text-gray-600">
          We've sent a verification link to{' '}
          <span className="font-medium text-gray-900">{user?.email}</span>. Click the link in
          that email to activate your account.
        </p>

        {resendResult && (
          <Alert
            variant={resendResult.ok ? 'success' : 'error'}
            message={resendResult.message}
          />
        )}

        <Button onClick={handleResend} isLoading={isResending} variant="secondary" fullWidth>
          Resend verification email
        </Button>

        <button
          onClick={() => logout()}
          className="block w-full pt-2 text-sm font-medium text-gray-500 hover:text-gray-700"
        >
          Sign out
        </button>

        <p className="pt-2 text-xs text-gray-400">
          Wrong email?{' '}
          <Link to="/register" className="font-medium text-brand-600 hover:text-brand-700">
            Register again
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
