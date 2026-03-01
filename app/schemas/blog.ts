import * as z from 'zod';

export const BlogPostSchema = z.object({
  title: z.string().min(5, { message: 'Title must be at least 5 characters' }),
  content: z
    .string()
    .min(20, { message: 'Content must be at least 20 characters' }),
  imageId: z.string().optional()
});

export type BlogPostData = z.infer<typeof BlogPostSchema>;
