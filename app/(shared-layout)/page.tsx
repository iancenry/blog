import type { Metadata } from 'next';
import Link from 'next/link';
import { buttonVariants } from '@/app/components/ui/button';

export const metadata: Metadata = {
  title: 'Home',
  description:
    'A place to share ideas, learn something new, and connect with fellow readers and writers.',
  openGraph: {
    title: 'Our Blog',
    description:
      'A place to share ideas, learn something new, and connect with fellow readers and writers.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1772307956262-42d4f7696876?q=80&w=2670&auto=format&fit=crop',
        width: 1200,
        height: 630,
        alt: 'Our Blog'
      }
    ]
  }
};
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/app/components/ui/card';
import { ArrowRight, BookOpen, PenLine, Users } from 'lucide-react';

const features = [
  {
    icon: BookOpen,
    title: 'Read articles',
    description:
      'Browse through a collection of posts covering a wide range of topics.'
  },
  {
    icon: PenLine,
    title: 'Share your thoughts',
    description: 'Create and publish your own blog posts with image support.'
  },
  {
    icon: Users,
    title: 'Join the conversation',
    description:
      'Leave comments, engage with authors, and be part of a growing community.'
  }
];

export default function Home() {
  return (
    <div className='flex flex-col items-center'>
      <section className='w-full py-24 sm:py-32 text-center'>
        <h1 className='text-4xl sm:text-6xl font-extrabold tracking-tight'>
          Welcome to{' '}
          <span className='bg-linear-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent'>
            Our Blog
          </span>
        </h1>
        <p className='mt-6 max-w-2xl mx-auto text-lg text-muted-foreground'>
          A place to share ideas, learn something new, and connect with fellow
          readers and writers.
        </p>
        <div className='mt-10 flex flex-wrap items-center justify-center gap-4'>
          <Link href='/blog' className={buttonVariants({ size: 'lg' })}>
            Browse posts
            <ArrowRight className='ml-2 h-4 w-4' />
          </Link>
          <Link
            href='/create'
            className={buttonVariants({ variant: 'outline', size: 'lg' })}
          >
            Write a post
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className='w-full max-w-5xl pb-24'>
        <div className='grid grid-cols-1 sm:grid-cols-3 gap-6'>
          {features.map((feature) => (
            <Card key={feature.title} className='text-center'>
              <CardHeader>
                <div className='mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10'>
                  <feature.icon className='h-6 w-6 text-primary' />
                </div>
                <CardTitle>{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className='text-sm'>
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
