import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../hooks/useAuth';
import * as userApi from '../api/user.api';
import * as authApi from '../api/auth.api';
import {
  updateProfileSchema,
  type UpdateProfileFormValues,
  changePasswordSchema,
  type ChangePasswordFormValues,
} from '../utils/validation';
import { parseError, type AppError } from '../utils/errorHandler';
import { AppLayout } from '../components/layout/AppLayout';
import { TextField } from '../components/common/TextField';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { Badge } from '../components/common/Badge';

const ROLE_LABELS: Record<string, string> = {
  CLIENT: 'Client',
  WORKER: 'Worker',
  MODERATOR: 'Moderator',
  SUPPORT: 'Support Agent',
  ADMIN: 'Administrator',
  SUPER_ADMIN: 'Super Administrator',
};

export default function ProfilePage() {
  const { user, refreshUser, logoutAll } = useAuth();

  if (!user) return null;

  return (
    <AppLayout>
      <div className="space-y-8">
        <ProfileHeader />
        <ProfileForm onSaved={refreshUser} />
        <ChangePasswordCard />
        <SecurityCard onLogoutAll={logoutAll} />
      </div>
    </AppLayout>
  );

  function ProfileHeader() {
    const initials = `${user!.firstName[0] ?? ''}${user!.lastName[0] ?? ''}`.toUpperCase();
    return (
      <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-xl font-semibold text-brand-700">
          {initials}
        </div>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">
            {user!.firstName} {user!.lastName}
          </h1>
          <p className="text-sm text-gray-500">{user!.email}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge variant="brand">{ROLE_LABELS[user!.role] ?? user!.role}</Badge>
            {user!.emailVerified ? (
              <Badge variant="success">Email verified</Badge>
            ) : (
              <Badge variant="warning">Email not verified</Badge>
            )}
            {!user!.accountNonLocked && <Badge variant="warning">Account locked</Badge>}
          </div>
        </div>
      </div>
    );
  }
}

// ─── Profile edit form ───────────────────────────────────────────────────────

function ProfileForm({ onSaved }: { onSaved: () => Promise<void> }) {
  const { user } = useAuth();
  const [serverError, setServerError] = useState<AppError | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      phoneNumber: user?.phoneNumber ?? '',
      city: user?.city ?? '',
      country: user?.country ?? '',
      gender: user?.gender ?? '',
    },
  });

  const onSubmit = async (values: UpdateProfileFormValues) => {
    setServerError(null);
    setSuccessMsg(null);
    setIsSubmitting(true);
    try {
      // Strip empty strings so we don't overwrite existing values with blanks
      const payload = Object.fromEntries(
        Object.entries(values).filter(([, v]) => v !== '')
      );
      await userApi.updateMyProfile(payload);
      await onSaved();
      setSuccessMsg('Profile updated successfully.');
    } catch (err) {
      setServerError(parseError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-base font-semibold text-gray-900">Personal information</h2>
      <p className="mt-1 text-sm text-gray-500">Update your name, phone, and address.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
        {serverError && (
          <Alert variant="error" title={serverError.title} message={serverError.message} />
        )}
        {successMsg && <Alert variant="success" message={successMsg} />}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="First name" error={errors.firstName?.message} {...register('firstName')} />
          <TextField label="Last name" error={errors.lastName?.message} {...register('lastName')} />
        </div>

        <TextField
          label="Email address"
          value={user?.email ?? ''}
          disabled
          title="Email cannot be changed here"
        />

        <TextField
          label="Phone number"
          type="tel"
          placeholder="+1234567890"
          error={errors.phoneNumber?.message}
          {...register('phoneNumber')}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="City" error={errors.city?.message} {...register('city')} />
          <TextField label="Country" error={errors.country?.message} {...register('country')} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField label="Gender" error={errors.gender?.message} {...register('gender')} />
          {/* <TextField label="Country" error={errors.country?.message} {...register('country')} /> */}
        </div>

        <div className="flex justify-end">
          <Button type="submit" isLoading={isSubmitting} disabled={!isDirty}>
            Save changes
          </Button>
        </div>
      </form>
    </div>
  );
}

// ─── Change password ──────────────────────────────────────────────────────────

function ChangePasswordCard() {
  const [serverError, setServerError] = useState<AppError | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = async (values: ChangePasswordFormValues) => {
    setServerError(null);
    setSuccessMsg(null);
    setIsSubmitting(true);
    try {
      await authApi.changePassword(values);
      setSuccessMsg(
        'Password changed successfully. You have been signed out of all other devices.'
      );
      reset();
    } catch (err) {
      setServerError(parseError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-base font-semibold text-gray-900">Change password</h2>
      <p className="mt-1 text-sm text-gray-500">
        Changing your password signs you out of all other devices.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4" noValidate>
        {serverError && (
          <Alert variant="error" title={serverError.title} message={serverError.message} />
        )}
        {successMsg && <Alert variant="success" message={successMsg} />}

        <TextField
          label="Current password"
          type="password"
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          {...register('currentPassword')}
        />
        <TextField
          label="New password"
          type="password"
          autoComplete="new-password"
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />
        <TextField
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <div className="flex justify-end">
          <Button type="submit" isLoading={isSubmitting}>
            Update password
          </Button>
        </div>
      </form>
    </div>
  );
}

// ─── Security: logout everywhere ───────────────────────────────────────────────

function SecurityCard({ onLogoutAll }: { onLogoutAll: () => Promise<void> }) {
  const [isLoading, setIsLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleClick = async () => {
    setIsLoading(true);
    await onLogoutAll();
    setIsLoading(false);
    setDone(true);
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="text-base font-semibold text-gray-900">Security</h2>
      <p className="mt-1 text-sm text-gray-500">
        Sign out of this account on every device, including this one.
      </p>

      {done ? (
        <div className="mt-4">
          <Alert variant="info" message="You have been signed out of all devices." />
        </div>
      ) : (
        <div className="mt-4">
          <Button variant="danger" isLoading={isLoading} onClick={handleClick}>
            Sign out of all devices
          </Button>
        </div>
      )}
    </div>
  );
}
