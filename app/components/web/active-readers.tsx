'use client';

import { api } from '@/convex/_generated/api';
import usePresence from '@convex-dev/presence/react';
import FacePile from '@convex-dev/presence/facepile';
import { authClient } from '@/lib/auth-client';
import { Eye } from 'lucide-react';

export function ActiveReaders({ postId }: { postId: string }) {
  const { data: session } = authClient.useSession();
  const userName = session?.user?.name ?? 'Anonymous';

  const presenceState = usePresence(api.presence, `blog-${postId}`, userName);

  const readers = presenceState ?? [];

  if (readers.length === 0) return null;

  return (
    <div className='flex items-center gap-2'>
      <Eye className='h-4 w-4 text-muted-foreground' />
      <span className='text-sm text-muted-foreground'>
        {readers.length} {readers.length === 1 ? 'reader' : 'readers'} now
      </span>
      <div className='text-black'>
        <FacePile presenceState={readers} />
      </div>
    </div>
  );
}
