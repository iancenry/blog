import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { buttonVariants } from '../components/ui/button';

export const metadata: Metadata = {
  title: 'Authentication',
  description: 'Sign in or create an account.'
};

interface Props {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: Props) {
  {
    return (
      <div className='flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black'>
        <div className='absolute top-5 left-5'>
          <Link href='/' className={buttonVariants({ variant: 'secondary' })}>
            <ArrowLeft className=' size-4' size={24} /> Back
          </Link>
        </div>
        <main className='w-full max-w-md mx-w-auto'>{children}</main>
      </div>
    );
  }
}
