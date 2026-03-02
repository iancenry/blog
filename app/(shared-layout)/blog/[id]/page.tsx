import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { fetchQuery, preloadQuery } from 'convex/nextjs';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { buttonVariants } from '@/app/components/ui/button';
import { Separator } from '@/app/components/ui/separator';
import { CommentSection } from '@/app/components/web/comment-section';
import { ActiveReaders } from '@/app/components/web/active-readers';
import type { Metadata } from 'next';

const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1772307956262-42d4f7696876?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;

  try {
    const post = await fetchQuery(api.posts.getPost, {
      id: id as Id<'posts'>
    });

    if (!post) {
      return { title: 'Post Not Found' };
    }

    const imageUrl = post.imageUrl ?? DEFAULT_IMAGE;
    const description = post.content.slice(0, 160);

    return {
      title: post.title,
      description,
      openGraph: {
        title: post.title,
        description,
        type: 'article',
        publishedTime: new Date(post._creationTime).toISOString(),
        images: [
          {
            url: imageUrl,
            width: 1200,
            height: 630,
            alt: post.title
          }
        ]
      },
      twitter: {
        card: 'summary_large_image',
        title: post.title,
        description,
        images: [imageUrl]
      }
    };
  } catch {
    return { title: 'Post Not Found' };
  }
}

export default async function BlogPost({ params }: Props) {
  const { id } = await params;

  let post;
  let preloadedComments;
  try {
    [post, preloadedComments] = await Promise.all([
      fetchQuery(api.posts.getPost, { id: id as Id<'posts'> }),
      preloadQuery(api.comments.getComments, {
        postId: id as Id<'posts'>
      })
    ]);
  } catch {
    notFound();
  }

  if (!post) {
    notFound();
  }

  const imageUrl = post.imageUrl ?? DEFAULT_IMAGE;

  return (
    <div className='py-12 max-w-3xl mx-auto'>
      <Link
        href='/blog'
        className={buttonVariants({ variant: 'ghost' }) + ' mb-8'}
      >
        <ArrowLeft className='h-4 w-4' />
        Back to blog
      </Link>

      <div className='relative h-72 sm:h-96 w-full rounded-lg overflow-hidden mb-8'>
        <Image
          src={imageUrl}
          alt={post.title}
          fill
          className='object-cover'
          priority
        />
      </div>

      <h1 className='text-3xl sm:text-4xl font-extrabold tracking-tight mb-4'>
        {post.title}
      </h1>

      <div className='flex items-center justify-between mb-8'>
        <p className='text-sm text-muted-foreground'>
          {new Date(post._creationTime).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </p>
        <ActiveReaders postId={id} />
      </div>

      <Separator className='mb-8' />

      <article className='prose dark:prose-invert max-w-none whitespace-pre-wrap'>
        {post.content}
      </article>

      <Separator className='my-8' />

      <CommentSection preloadedComments={preloadedComments} postId={post._id} />
    </div>
  );
}
