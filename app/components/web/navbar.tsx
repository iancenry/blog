'use client';

import { Button, buttonVariants } from '@/app/components/ui/button';
import Image from 'next/image';
import Link from 'next/link';
import { ThemeToggle } from './theme-toggle';
import { useConvexAuth } from 'convex/react';
import { authClient } from '@/lib/auth-client';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

export const Navbar = () => {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useConvexAuth();

  return (
    <nav className='w-full h-16 text-black dark:text-white flex items-center justify-center'>
      <div className='flex items-center justify-between w-full max-w-7xl px-4'>
        <Link href='/' className='text-lg font-semibold hover:text-gray-300'>
          <Image
            className='dark:invert'
            src='/next.svg'
            alt='Next.js logo'
            width={100}
            height={20}
            priority
          />
        </Link>

        <div className='flex items-center gap-4'>
          <Link href='/home' className={buttonVariants({ variant: 'ghost' })}>
            Home
          </Link>
          <Link href='/blog' className={buttonVariants({ variant: 'ghost' })}>
            Blog
          </Link>
          <Link href='/create' className={buttonVariants({ variant: 'ghost' })}>
            Create
          </Link>
        </div>

        <div className='flex items-center gap-4'>
          {isLoading ? null : isAuthenticated ? (
            <Button
              onClick={() =>
                authClient.signOut({
                  fetchOptions: {
                    onSuccess: () => {
                      toast.success('Logged out successfully');
                      router.push('/');
                    },
                    onError: ({ error }) => {
                      toast.error(`Failed to log out: ${error.message}`);
                    }
                  }
                })
              }
            >
              Logout
            </Button>
          ) : (
            <>
              <Link href='/auth/login' className={buttonVariants()}>
                Login
              </Link>
              <Link
                href='/auth/signup'
                className={buttonVariants({ variant: 'outline' })}
              >
                Sign Up
              </Link>
            </>
          )}
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
};
