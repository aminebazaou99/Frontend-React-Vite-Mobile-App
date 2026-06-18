import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as authApi from '../../api/auth.api';
import { forgotPasswordSchema, type ForgotPasswordFormValues } from '../../utils/validation';
import { parseError, type AppError } from '../../utils/errorHandler';
import { TextField } from '../../components/common/TextField';
import { Button } from '../../components/common/Button';
import { Alert } from '../../components/common/Alert';
import { AuthLayout } from '../../components/common/AuthLayout';

export default function ForgotPasswordPage() {
  const [serverError, setServerError] = useState<AppError | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setServerError(null);
    setIsSubmitting(true);
    try {
      await authApi.forgotPassword(values);
      // Always show success — backend intentionally returns success regardless
      // of whether the email exists, to prevent user enumeration.
      setSubmitted(true);
    } catch (err) {
      setServerError(parseError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <AuthLayout title="Check your email">
        <Alert
          variant="success"
          message="If an account exists with that email, a password reset link has been sent. The link expires in 60 minutes."
        />
        <Link
          to="/login"
          className="mt-6 block text-center text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          Back to sign in
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a reset link"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {serverError && (
          <Alert variant="error" title={serverError.title} message={serverError.message} />
        )}

        <TextField
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <Button type="submit" fullWidth isLoading={isSubmitting}>
          Send reset link
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        Remembered your password?{' '}
        <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
