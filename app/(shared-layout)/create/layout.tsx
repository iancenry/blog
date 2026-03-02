import type { Metadata } from 'next';
import { isAuthenticated } from '@/lib/auth-server';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'Create Post',
  description: 'Write and publish a new blog post.'
};

export default async function CreateLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const authed = await isAuthenticated();
  if (!authed) {
    redirect('/auth/login?callbackUrl=/create');
  }

  return children;
}
