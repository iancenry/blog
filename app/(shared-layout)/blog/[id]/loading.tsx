import { Skeleton } from '@/app/components/ui/skeleton';
import { Separator } from '@/app/components/ui/separator';

// streaming component that shows skeletons while the blog post is loading
export default function BlogPostLoading() {
  return (
    <div className='py-12 max-w-3xl mx-auto'>
      <Skeleton className='h-9 w-32 mb-8' />

      <Skeleton className='h-72 sm:h-96 w-full rounded-lg mb-8' />

      <Skeleton className='h-10 w-3/4 mb-4' />

      <div className='flex items-center justify-between mb-8'>
        <Skeleton className='h-4 w-40' />
        <Skeleton className='h-7 w-32' />
      </div>

      <Separator className='mb-8' />

      <div className='space-y-3'>
        <Skeleton className='h-4 w-full' />
        <Skeleton className='h-4 w-full' />
        <Skeleton className='h-4 w-5/6' />
        <Skeleton className='h-4 w-full' />
        <Skeleton className='h-4 w-4/6' />
        <Skeleton className='h-4 w-full' />
        <Skeleton className='h-4 w-3/4' />
      </div>

      <Separator className='my-8' />

      <Skeleton className='h-8 w-48 mb-6' />
      <div className='space-y-4'>
        <Skeleton className='h-20 w-full' />
        <Skeleton className='h-10 w-32' />
      </div>
    </div>
  );
}
