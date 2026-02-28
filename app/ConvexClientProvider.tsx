'use client';
import { ConvexBetterAuthProvider } from '@convex-dev/better-auth/react';
import { ConvexReactClient } from 'convex/react';
import { authClient } from '@/lib/auth-client';
const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!, {
  // This option ensures that the auth token is included in all Convex requests = optional
  expectAuth: true
});

interface Props {
  children: React.ReactNode;
  initialToken?: string | null;
}

export function ConvexClientProvider({ children, initialToken }: Props) {
  return (
    <ConvexBetterAuthProvider
      client={convex}
      authClient={authClient}
      initialToken={initialToken}
    >
      {children}
    </ConvexBetterAuthProvider>
  );
}
