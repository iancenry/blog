'use server';
import { fetchMutation } from 'convex/nextjs';
import { BlogPostData, BlogPostSchema } from '../schemas/blog';
import { api } from '@/convex/_generated/api';
import { redirect } from 'next/navigation';
import { getToken } from '@/lib/auth-server';

export async function createPostAction(data: BlogPostData) {
  const parsedData = BlogPostSchema.safeParse(data);

  if (!parsedData.success) {
    throw new Error('Invalid data');
  }

  const token = await getToken();

  await fetchMutation(
    api.posts.createPost,
    {
      title: parsedData.data.title,
      content: parsedData.data.content
    },
    { token }
  );

  redirect('/');
}

// export async function getPostsAction() {
//   const token = await getToken();

//   const posts = await fetchMutation(api.posts.getPosts, undefined, { token });
//   return posts;
// }
