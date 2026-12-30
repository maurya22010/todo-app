import { z } from 'zod';

const objectIdRegex = /^[a-fA-F0-9]{24}$/;

export const objectIdSchema = z.string().regex(objectIdRegex, 'We could not find that item.');

export const idParamSchema = z.object({
  id: objectIdSchema,
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
    email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters')
      .max(100, 'Password is too long'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const googleAuthSchema = z.object({
  credential: z.string().min(10, 'Google sign-in could not be completed. Please try again.'),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(16, 'This confirmation link is incomplete.'),
});

export const emailOnlySchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(16, 'This reset link is incomplete.'),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters')
      .max(100, 'Password is too long'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please provide a valid email address').toLowerCase(),
  bio: z.string().trim().max(300, 'Bio cannot exceed 300 characters').optional().default(''),
  phone: z.string().trim().max(25, 'Phone cannot exceed 25 characters').optional().default(''),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().optional().default(''),
    newPassword: z
      .string()
      .min(6, 'New password must be at least 6 characters')
      .max(100),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const todoPriorityEnum = z.enum(['low', 'medium', 'high']);
export const todoStatusEnum = z.enum(['pending', 'in-progress', 'completed']);

export const createTodoSchema = z.object({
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
  priority: todoPriorityEnum,
  status: todoStatusEnum,
  dueDate: z
    .string()
    .trim()
    .min(1, 'Please choose a due date')
    .transform((val) => {
      const date = new Date(val);
      return Number.isNaN(date.getTime()) ? null : date;
    })
    .refine((date) => date !== null, { message: 'Please choose a valid due date' }),
});

export const updateTodoSchema = createTodoSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' }
);

export const updateTodoStatusSchema = z.object({
  status: todoStatusEnum,
});

export const adminUpdateUserSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: z.string().trim().email().toLowerCase().optional(),
  bio: z.string().trim().max(300).optional(),
  phone: z.string().trim().max(25).optional(),
  role: z.enum(['user', 'admin']).optional(),
  isActive: z.boolean().optional(),
});

export const adminUpdateUserStatusSchema = z.object({
  isActive: z.boolean(),
});
