import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
    email: z.string().trim().email('Please enter a valid email address'),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters')
      .max(100, 'Password is too long'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters')
      .max(100, 'Password is too long'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address'),
  bio: z.string().trim().max(300, 'Bio cannot exceed 300 characters').optional().default(''),
  phone: z
    .string()
    .trim()
    .max(25, 'Phone number is too long')
    .refine(
      (val) => {
        if (!val) return true;
        const digits = val.replace(/[^\d]/g, '');
        return digits.length >= 7 && digits.length <= 15;
      },
      { message: 'Please enter a valid phone number' }
    )
    .optional()
    .default(''),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().optional().default(''),
    newPassword: z
      .string()
      .min(6, 'New password must be at least 6 characters')
      .max(100),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const todoSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Please enter a title for your task')
    .min(2, 'Title must be at least 2 characters')
    .max(140, 'Title cannot be longer than 140 characters'),
  description: z
    .string()
    .trim()
    .min(1, 'Please enter a description for your task')
    .min(5, 'Description must be at least 5 characters')
    .max(2000, 'Description cannot be longer than 2000 characters'),
  priority: z
    .string()
    .min(1, 'Please select a priority level')
    .refine((v) => ['low', 'medium', 'high'].includes(v), {
      message: 'Please select a valid priority level',
    }),
  status: z
    .string()
    .min(1, 'Please select a status')
    .refine((v) => ['pending', 'in-progress', 'completed'].includes(v), {
      message: 'Please select a valid status',
    }),
  dueDate: z
    .string()
    .trim()
    .min(1, 'Please choose a due date')
    .refine((val) => !Number.isNaN(new Date(val).getTime()), {
      message: 'Please choose a valid due date',
    }),
});

export const adminUserEditSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address'),
  bio: z.string().trim().max(300).optional().default(''),
  phone: z.string().trim().max(25).optional().default(''),
  role: z.enum(['user', 'admin']),
  isActive: z.boolean(),
});
