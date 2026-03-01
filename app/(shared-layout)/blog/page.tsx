'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/app/components/ui/card';

import { api } from '@/convex/_generated/api';
import { useQuery } from 'convex/react';

export default function Blog() {
  const data = useQuery(api.posts.getPosts);

  return (
    <div className='py-12'>
      <div className='text-center mb-12'>
        <h1 className='text-4xl font-extrabold tracking-tight sm:text-5xl'>
          Create Post
        </h1>
        <p className='mt-4 text-muted-foreground'>
          Create your own blog article.
        </p>
      </div>

      <Card className='w-full max-w-2xl mx-auto'>
        <CardHeader>
          <CardTitle>New Post</CardTitle>
          <CardDescription>
            This is where the form to create a new blog post will go.
          </CardDescription>
        </CardHeader>
        <CardContent></CardContent>
      </Card>
    </div>
  );
}
