import Link from 'next/link';
import { buttonVariants } from '@/app/components/ui/button';

export default function BlogNotFound() {
  return (
    <div className='flex flex-col items-center justify-center py-24 text-center'>
      <h1 className='text-6xl font-extrabold tracking-tight'>404</h1>
      <p className='mt-4 text-lg text-muted-foreground'>
        The blog post you&apos;re looking for doesn&apos;t exist or has been
        removed.
      </p>
      <Link
        href='/blog'
        className={buttonVariants({ variant: 'default' }) + ' mt-8'}
      >
        Back to blog
      </Link>
    </div>
  );
}
