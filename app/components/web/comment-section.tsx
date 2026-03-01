'use client';

import { api } from '@/convex/_generated/api';
import { Id } from '@/convex/_generated/dataModel';
import { useMutation, useQuery } from 'convex/react';
import { authClient } from '@/lib/auth-client';
import { Button } from '@/app/components/ui/button';
import { Textarea } from '@/app/components/ui/textarea';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export function CommentSection({ postId }: { postId: Id<'posts'> }) {
  const { data: session } = authClient.useSession();
  const comments = useQuery(api.comments.getComments, { postId });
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
                  <Button
                    variant='ghost'
                    size='icon'
                    className='h-8 w-8 text-muted-foreground hover:text-destructive'
                    onClick={() => handleDelete(comment._id)}
                  >
                    <Trash2 className='h-4 w-4' />
                  </Button>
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
