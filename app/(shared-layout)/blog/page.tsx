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
import Image from 'next/image';
import Link from 'next/link';

const BLOG_IMAGES = [
  'https://plus.unsplash.com/premium_photo-1730805336219-47b46c34dc74?q=80&w=2600&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'https://images.unsplash.com/photo-1772307956262-42d4f7696876?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'https://images.unsplash.com/photo-1771149076648-d0fdcd270f86?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'https://images.unsplash.com/photo-1772173333491-555d159a9b9a?q=80&w=1530&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'https://images.unsplash.com/photo-1755018237558-5f9edc544504?q=80&w=1335&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'
];

export default function Blog() {
  const data = useQuery(api.posts.getPosts);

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

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
        {data?.map((post, index) => (
          <Link key={post._id} href={`/blog/${post._id}`}>
            <Card className='overflow-hidden hover:shadow-lg transition-shadow pt-0'>
              <div className='relative h-48 w-full'>
                <Image
                  src={BLOG_IMAGES[index % BLOG_IMAGES.length]}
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
    </div>
  );
}
