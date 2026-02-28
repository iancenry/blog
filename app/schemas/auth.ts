import * as z from 'zod';

export const SignInSchema = z.object({
  email: z.email({ message: 'Please enter a valid email' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters' })
});

export type SignInData = z.infer<typeof SignInSchema>;

export const SignUpSchema = z
  .object({
    name: z
      .string()
      .min(2, { message: 'Name must be at least 2 characters' })
      .max(30, { message: 'Name must be at most 30 characters' }),
    email: z.email({ message: 'Please enter a valid email' }),
    password: z
      .string()
      .min(6, { message: 'Password must be at least 6 characters' }),
    confirmPassword: z
      .string()
      .min(6, { message: 'Confirm password must be at least 6 characters' })
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword']
  });

export type SignUpData = z.infer<typeof SignUpSchema>;
