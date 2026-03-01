'use client';

import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { useMutation, usePreloadedQuery } from 'convex/react';
import type { Preloaded } from 'convex/react';
import { authClient } from '@/lib/auth-client';
import {
  Avatar,
  AvatarFallback,
  AvatarImage
} from '@/app/components/ui/avatar';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/app/components/ui/alert-dialog';
import { Button } from '@/app/components/ui/button';
import { Textarea } from '@/app/components/ui/textarea';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface Props {
  preloadedComments: Preloaded<typeof api.comments.getComments>;
  postId: Id<'posts'>;
}

export function CommentSection({ preloadedComments, postId }: Props) {
  const { data: session } = authClient.useSession();
  const comments = usePreloadedQuery(preloadedComments);
  const addComment = useMutation(api.comments.addComment);
  const deleteComment = useMutation(api.comments.deleteComment);
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsSubmitting(true);
    try {
      await addComment({ postId, content: content.trim() });
      setContent('');
      toast.success('Comment added');
    } catch {
      toast.error('Failed to add comment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: Id<'comments'>) => {
    try {
      await deleteComment({ id });
      toast.success('Comment deleted');
    } catch {
      toast.error('Failed to delete comment');
    }
  };

  return (
    <div>
      <h2 className='text-2xl font-bold mb-6'>
        Comments {comments ? `(${comments.length})` : ''}
      </h2>

      {session ? (
        <form onSubmit={handleSubmit} className='mb-8 space-y-4'>
          <Textarea
            placeholder='Write a comment...'
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
          />
          <Button type='submit' disabled={isSubmitting || !content.trim()}>
            {isSubmitting ? 'Posting...' : 'Post comment'}
          </Button>
        </form>
      ) : (
        <p className='text-muted-foreground mb-8'>
          Please sign in to leave a comment.
        </p>
      )}

      <div className='space-y-6'>
        {comments?.length === 0 && (
          <p className='text-muted-foreground'>
            No comments yet. Be the first to comment!
          </p>
        )}
        {comments?.map((comment) => (
          <div key={comment._id} className='flex gap-4'>
            <Avatar className='h-8 w-8'>
              <AvatarImage
                src={`https://avatar.vercel.sh/${encodeURIComponent(comment.authorName)}`}
                alt={comment.authorName}
              />
              <AvatarFallback>
                {comment.authorName
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .toUpperCase()
                  .slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div className='flex-1 space-y-1'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center gap-2'>
                  <span className='font-semibold text-sm'>
                    {comment.authorName}
                  </span>
                  <span className='text-xs text-muted-foreground'>
                    {new Date(comment._creationTime).toLocaleDateString(
                      'en-US',
                      {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      }
                    )}
                  </span>
                </div>
                {session?.user && comment.authorId === session.user.id && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant='ghost'
                        size='icon'
                        className='h-8 w-8 text-muted-foreground hover:text-destructive'
                      >
                        <Trash2 className='h-4 w-4' />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete comment?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently
                          delete your comment.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(comment._id)}
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>
              <p className='text-sm'>{comment.content}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
