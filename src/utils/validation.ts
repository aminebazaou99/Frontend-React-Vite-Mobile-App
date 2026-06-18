import { z } from 'zod';

// Matches the backend's @Pattern regex in RegisterRequest.java exactly
const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;

const NAME_REGEX = /^[a-zA-ZÀ-ÿ\s'-]+$/;

const PHONE_REGEX = /^\+?[1-9]\d{1,14}$/;

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Email format is invalid'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    firstName: z
      .string()
      .min(2, 'First name must be at least 2 characters')
      .max(80, 'First name must be at most 80 characters')
      .regex(NAME_REGEX, 'First name contains invalid characters'),
    lastName: z
      .string()
      .min(2, 'Last name must be at least 2 characters')
      .max(80, 'Last name must be at most 80 characters')
      .regex(NAME_REGEX, 'Last name contains invalid characters'),
    email: z.string().min(1, 'Email is required').email('Email format is invalid'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128, 'Password must be at most 128 characters')
      .regex(
        PASSWORD_REGEX,
        'Password must contain an uppercase letter, lowercase letter, digit, and special character'
      ),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    phoneNumber: z
      .string()
      .regex(PHONE_REGEX, 'Invalid phone number format')
      .optional()
      .or(z.literal('')),
    role: z.enum(['CLIENT', 'WORKER'], {
      message: 'Please select an account type',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Email format is invalid'),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128)
      .regex(
        PASSWORD_REGEX,
        'Password must contain an uppercase letter, lowercase letter, digit, and special character'
      ),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(128)
      .regex(
        PASSWORD_REGEX,
        'Password must contain an uppercase letter, lowercase letter, digit, and special character'
      ),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

export const updateProfileSchema = z.object({
  firstName: z.string().min(2).max(80).regex(NAME_REGEX).optional().or(z.literal('')),
  lastName: z.string().min(2).max(80).regex(NAME_REGEX).optional().or(z.literal('')),
  phoneNumber: z.string().regex(PHONE_REGEX).optional().or(z.literal('')),
  gender: z.string().optional().or(z.literal('')),
  addressLine1: z.string().max(255).optional().or(z.literal('')),
  addressLine2: z.string().max(255).optional().or(z.literal('')),
  city: z.string().max(100).optional().or(z.literal('')),
  state: z.string().max(100).optional().or(z.literal('')),
  postalCode: z.string().max(20).optional().or(z.literal('')),
  country: z.string().max(100).optional().or(z.literal('')),
});

export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>;
