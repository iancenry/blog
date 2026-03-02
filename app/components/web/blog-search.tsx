'use client';

import { useQuery } from 'convex/react';
import { api } from '@/convex/_generated/api';
import { Input } from '@/app/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/app/components/ui/card';
import Image from 'next/image';
import Link from 'next/link';
import { Search, X } from 'lucide-react';
import { Button } from '@/app/components/ui/button';

const BLOG_IMAGES = [
  'https://plus.unsplash.com/premium_photo-1730805336219-47b46c34dc74?q=80&w=2600&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'https://images.unsplash.com/photo-1772307956262-42d4f7696876?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'https://images.unsplash.com/photo-1771149076648-d0fdcd270f86?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'https://images.unsplash.com/photo-1772173333491-555d159a9b9a?q=80&w=1530&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  'https://images.unsplash.com/photo-1755018237558-5f9edc544504?q=80&w=1335&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'
];

export default function BlogSearch({ searchTerm }: { searchTerm: string }) {
  // Only fire the search query when there's a non-empty term
  const results = useQuery(
    api.posts.searchPosts,
    searchTerm.trim() ? { query: searchTerm.trim() } : 'skip'
  );

  if (!searchTerm.trim()) return null;

  return (
    <div className='mb-8'>
      <p className='text-sm text-muted-foreground mb-4'>
        {results === undefined
          ? 'Searching...'
          : `${results.length} result${results.length !== 1 ? 's' : ''} for "${searchTerm.trim()}"`}
      </p>

      {results && results.length > 0 && (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'>
          {results.map((post, index) => (
            <Link key={post._id} href={`/blog/${post._id}`}>
              <Card className='overflow-hidden hover:shadow-lg transition-shadow pt-0'>
                <div className='relative h-48 w-full'>
                  <Image
                    src={
                      post.imageUrl ?? BLOG_IMAGES[index % BLOG_IMAGES.length]
                    }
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
      )}

      {results && results.length === 0 && (
        <p className='text-center text-muted-foreground py-8'>
          No posts found matching your search.
        </p>
      )}
    </div>
  );
}

export function SearchBar({
  value,
  onChange,
  onClear
}: {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
}) {
  return (
    <div className='relative max-w-md mx-auto mb-8'>
      <Search className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
      <Input
        placeholder='Search posts by title or content...'
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className='pl-10 pr-10'
      />
      {value && (
        <Button
          variant='ghost'
          size='icon'
          className='absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7'
          onClick={onClear}
        >
          <X className='h-4 w-4' />
        </Button>
      )}
    </div>
  );
}
