'use server';
import { fetchMutation } from 'convex/nextjs';
import { BlogPostSchema } from '../schemas/blog';
import { api } from '@/convex/_generated/api';
import { redirect } from 'next/navigation';
import { getToken } from '@/lib/auth-server';
import type { Id } from '@/convex/_generated/dataModel';

export async function generateImageUploadUrl() {
  const token = await getToken();
  return await fetchMutation(api.posts.generateUploadUrl, {}, { token });
}

export async function createPostAction(formData: FormData) {
  try {
    const data = {
      title: formData.get('title') as string,
      content: formData.get('content') as string
    };
    const image = formData.get('image') as File | null;

    const parsedData = BlogPostSchema.safeParse(data);

    if (!parsedData.success) {
      throw new Error('Invalid data');
    }

    const token = await getToken();

    let imageId: Id<'_storage'> | undefined;

    if (image && image.size > 0) {
      const uploadUrl = await fetchMutation(
        api.posts.generateUploadUrl,
        {},
        { token }
      );
      const uploadResult = await fetch(uploadUrl, {
        method: 'POST',
        headers: { 'Content-Type': image.type },
        body: image
      });
      const { storageId } = await uploadResult.json();
      imageId = storageId;
    }

    await fetchMutation(
      api.posts.createPost,
      {
        title: parsedData.data.title,
        content: parsedData.data.content,
        imageId
      },
      { token }
    );
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : 'Failed to create post'
    );
  }

  redirect('/blog');
}

// export async function getPostsAction() {
//   const token = await getToken();

//   const posts = await fetchMutation(api.posts.getPosts, undefined, { token });
//   return posts;
// }
