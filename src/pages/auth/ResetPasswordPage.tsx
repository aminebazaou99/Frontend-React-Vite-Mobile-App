import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as authApi from '../../api/auth.api';
import { resetPasswordSchema, type ResetPasswordFormValues } from '../../utils/validation';
import { parseError, type AppError } from '../../utils/errorHandler';
import { TextField } from '../../components/common/TextField';
import { Button } from '../../components/common/Button';
import { Alert } from '../../components/common/Alert';
import { AuthLayout } from '../../components/common/AuthLayout';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [serverError, setServerError] = useState<AppError | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
  });

  if (!token) {
    return (
      <AuthLayout title="Invalid link">
        <Alert
          variant="error"
          title="Missing token"
          message="This password reset link is invalid or incomplete. Please request a new one."
        />
        <Link
          to="/forgot-password"
          className="mt-6 block text-center text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          Request a new link
        </Link>
      </AuthLayout>
    );
  }

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setServerError(null);
    setIsSubmitting(true);
    try {
      await authApi.resetPassword({ token, ...values });
      navigate('/login', {
        replace: true,
        state: { message: 'Password reset successfully. Please sign in.' },
      });
    } catch (err) {
      setServerError(parseError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Set a new password" subtitle="Choose a strong, unique password">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {serverError && (
          <Alert variant="error" title={serverError.title} message={serverError.message} />
        )}

        <TextField
          label="New password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />
        <p className="!-mt-3 text-xs text-gray-400">
          At least 8 characters with uppercase, lowercase, a digit, and a special character.
        </p>

        <TextField
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button type="submit" fullWidth isLoading={isSubmitting}>
          Reset password
        </Button>
      </form>
    </AuthLayout>
  );
}
