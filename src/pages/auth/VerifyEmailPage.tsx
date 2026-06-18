import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import * as authApi from '../../api/auth.api';
import { parseError, type AppError } from '../../utils/errorHandler';
import { Alert } from '../../components/common/Alert';
import { AuthLayout } from '../../components/common/AuthLayout';

type Status = 'verifying' | 'success' | 'error';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  // Missing token is a pure render-time derivation from the URL — it must
  // not be pushed into state via an effect (that causes an extra render
  // pass). Only the actual async verification call belongs in the effect.
  if (!token) {
    return (
      <AuthLayout title="Email verification">
        <div className="space-y-4">
          <Alert
            variant="error"
            title="Missing token"
            message="This verification link is incomplete."
          />
          <Link
            to="/login"
            className="block text-center text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            Back to sign in
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return <VerifyEmailWithToken token={token} />;
}

/**
 * Separated so the effect only ever runs with a guaranteed non-null token,
 * keeping the async verification flow simple and the dependency array honest.
 */
function VerifyEmailWithToken({ token }: { token: string }) {
  const [status, setStatus] = useState<Status>('verifying');
  const [error, setError] = useState<AppError | null>(null);

  useEffect(() => {
    let cancelled = false;

    authApi
      .verifyEmail(token)
      .then(() => {
        if (!cancelled) setStatus('success');
      })
      .catch((err) => {
        if (!cancelled) {
          setStatus('error');
          setError(parseError(err));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <AuthLayout title="Email verification">
      {status === 'verifying' && (
        <div className="flex flex-col items-center gap-3 py-4">
          <svg className="h-8 w-8 animate-spin text-brand-600" viewBox="0 0 24 24" fill="none">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          <p className="text-sm text-gray-500">Verifying your email...</p>
        </div>
      )}

      {status === 'success' && (
        <div className="space-y-4">
          <Alert
            variant="success"
            message="Your email has been verified successfully. You can now sign in."
          />
          <Link
            to="/login"
            className="block rounded-lg bg-brand-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-brand-700"
          >
            Continue to sign in
          </Link>
        </div>
      )}

      {status === 'error' && error && (
        <div className="space-y-4">
          <Alert variant="error" title={error.title} message={error.message} />
          <Link
            to="/login"
            className="block text-center text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            Back to sign in
          </Link>
        </div>
      )}
    </AuthLayout>
  );
}
