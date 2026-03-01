import { mutation, query } from './_generated/server';
import { ConvexError, v } from 'convex/values';
import { authComponent } from './betterAuth/auth';

export const createPost = mutation({
  args: {
    title: v.string(),
    content: v.string()
  },
  handler: async (ctx, { title, content }) => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      throw new ConvexError('Not authenticated');
    }

    const id = await ctx.db.insert('posts', {
      title,
      content,
      authorId: user._id
    });
    return id;
  }
});

export const getPosts = query({
  handler: async (ctx) => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      throw new ConvexError('Not authenticated');
    }

    const posts = await ctx.db
      .query('posts')
      .filter((post) => post.eq(post.field('authorId'), user._id))
      .order('desc')
      .collect();
    return posts;
  }
});
