import { mutation, query } from './_generated/server';
import { ConvexError, v } from 'convex/values';
import { authComponent } from './betterAuth/auth';

export const getComments = query({
  args: { postId: v.id('posts') },
  handler: async (ctx, { postId }) => {
    return await ctx.db
      .query('comments')
      .withIndex('by_post', (q) => q.eq('postId', postId))
      .order('desc')
      .collect();
  }
});

export const addComment = mutation({
  args: {
    postId: v.id('posts'),
    content: v.string()
  },
  handler: async (ctx, { postId, content }) => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      throw new ConvexError('Not authenticated');
    }

    const post = await ctx.db.get(postId);
    if (!post) {
      throw new ConvexError('Post not found');
    }

    return await ctx.db.insert('comments', {
      postId,
      authorId: user._id,
      authorName: user.name ?? 'Anonymous',
      content
    });
  }
});

export const deleteComment = mutation({
  args: { id: v.id('comments') },
  handler: async (ctx, { id }) => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      throw new ConvexError('Not authenticated');
    }

    const comment = await ctx.db.get(id);
    if (!comment) {
      throw new ConvexError('Comment not found');
    }

    if (comment.authorId !== user._id) {
      throw new ConvexError('Not authorized to delete this comment');
    }

    await ctx.db.delete(id);
  }
});
