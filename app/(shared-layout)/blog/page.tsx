import type { Metadata } from 'next';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/app/components/ui/card';

import { api } from '@/convex/_generated/api';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Insights and updates from our team.',
  openGraph: {
    title: 'Blog | Our Blog',
    description: 'Insights and updates from our team.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1772307956262-42d4f7696876?q=80&w=2670&auto=format&fit=crop',
        width: 1200,
        height: 630,
        alt: 'Blog'
      }
    ]
  }
};
import { fetchQuery } from 'convex/nextjs';
import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { Skeleton } from '@/app/components/ui/skeleton';
import BlogPageClient from './blog-page-client';

const BLOG_IMAGES = [
  'https://plus.unsplash.com/premium_photo-1730805336219-47b46c34dc74?q=80&w=2600&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'https://images.unsplash.com/photo-1772307956262-42d4f7696876?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'https://images.unsplash.com/photo-1771149076648-d0fdcd270f86?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'https://images.unsplash.com/photo-1772173333491-555d159a9b9a?q=80&w=1530&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'https://images.unsplash.com/photo-1755018237558-5f9edc544504?q=80&w=1335&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'
];

function BlogSkeleton() {
  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className='overflow-hidden pt-0'>
          <Skeleton className='h-48 w-full rounded-none' />
          <CardHeader>
            <Skeleton className='h-5 w-3/4' />
            <Skeleton className='h-4 w-1/4 mt-2' />
          </CardHeader>
          <CardContent>
            <div className='space-y-2'>
              <Skeleton className='h-4 w-full' />
              <Skeleton className='h-4 w-5/6' />
              <Skeleton className='h-4 w-2/3' />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

async function BlogList() {
  const data = await fetchQuery(api.posts.getPosts);

  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
      {data?.map((post, index) => (
        <Link key={post._id} href={`/blog/${post._id}`}>
          <Card className='overflow-hidden hover:shadow-lg transition-shadow pt-0'>
            <div className='relative h-48 w-full'>
              <Image
                src={post.imageUrl ?? BLOG_IMAGES[index % BLOG_IMAGES.length]}
                alt={post.title}
                fill
                className='object-cover'
              />
            </div>
            <CardHeader>
              <CardTitle>{post.title}</CardTitle>
              <CardDescription>
                {new Date(post._creationTime).toLocaleDateString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className='text-muted-foreground line-clamp-3'>
                {post.content}
              </p>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}

export default function Blog() {
  return (
    <div className='py-12'>
      <div className='text-center mb-12'>
        <h1 className='text-4xl font-extrabold tracking-tight sm:text-5xl'>
          Our blog
        </h1>
        <p className='mt-4 text-muted-foreground'>
          Insights and updates from our team.
        </p>
      </div>

      <BlogPageClient>
        <Suspense fallback={<BlogSkeleton />}>
          <BlogList />
        </Suspense>
      </BlogPageClient>
    </div>
  );
}
