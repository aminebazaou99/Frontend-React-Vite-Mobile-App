import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../../hooks/useAuth';
import { registerSchema, type RegisterFormValues } from '../../utils/validation';
import { parseError, type AppError } from '../../utils/errorHandler';
import { TextField } from '../../components/common/TextField';
import { Button } from '../../components/common/Button';
import { Alert } from '../../components/common/Alert';
import { AuthLayout } from '../../components/common/AuthLayout';

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<AppError | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: 'CLIENT' },
  });

  const selectedRole = useWatch({ control, name: 'role' });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    setIsSubmitting(true);
    try {
      await registerUser({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
        phoneNumber: values.phoneNumber || undefined,
        role: values.role,
      });
      navigate('/verify-email-notice', { replace: true });
    } catch (err) {
      setServerError(parseError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Join as a client or as a worker">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {serverError && (
          <Alert variant="error" title={serverError.title} message={serverError.message} />
        )}

        {/* ── Role selector ─────────────────────────────────────────────── */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            I want to
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setValue('role', 'CLIENT')}
              className={`rounded-lg border px-4 py-3 text-sm font-medium transition-colors
                ${
                  selectedRole === 'CLIENT'
                    ? 'border-brand-500 bg-brand-50 text-brand-700 ring-1 ring-brand-500'
                    : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                }`}
            >
              Hire for a service
              <span className="mt-0.5 block text-xs text-gray-400">Client account</span>
            </button>
            <button
              type="button"
              onClick={() => setValue('role', 'WORKER')}
              className={`rounded-lg border px-4 py-3 text-sm font-medium transition-colors
                ${
                  selectedRole === 'WORKER'
                    ? 'border-brand-500 bg-brand-50 text-brand-700 ring-1 ring-brand-500'
                    : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                }`}
            >
              Search for work
              <span className="mt-0.5 block text-xs text-gray-400">Worker account</span>
            </button>
          </div>
          {errors.role && <p className="mt-1.5 text-sm text-red-600">{errors.role.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <TextField
            label="First name"
            autoComplete="given-name"
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <TextField
            label="Last name"
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
        </div>

        <TextField
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <TextField
          label="Phone number (optional)"
          type="tel"
          autoComplete="tel"
          placeholder="+1234567890"
          error={errors.phoneNumber?.message}
          {...register('phoneNumber')}
        />

        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password')}
        />
        <p className="!-mt-3 text-xs text-gray-400">
          At least 8 characters with uppercase, lowercase, a digit, and a special character.
        </p>

        <TextField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button type="submit" fullWidth isLoading={isSubmitting}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-500">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
