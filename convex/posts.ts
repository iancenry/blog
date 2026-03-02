import { mutation, query } from './_generated/server';
import { ConvexError, v } from 'convex/values';
import { authComponent } from './betterAuth/auth';

export const generateUploadUrl = mutation({
  handler: async (ctx) => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      throw new ConvexError('Not authenticated');
    }
    return await ctx.storage.generateUploadUrl();
  }
});

export const createPost = mutation({
  args: {
    title: v.string(),
    content: v.string(),
    imageId: v.optional(v.id('_storage'))
  },
  handler: async (ctx, { title, content, imageId }) => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      throw new ConvexError('Not authenticated');
    }

    const id = await ctx.db.insert('posts', {
      title,
      content,
      authorId: user._id,
      imageId
    });
    return id;
  }
});

export const getPost = query({
  args: { id: v.id('posts') },
  handler: async (ctx, { id }) => {
    const post = await ctx.db.get(id);
    if (!post) return null;
    return {
      ...post,
      imageUrl: post.imageId ? await ctx.storage.getUrl(post.imageId) : null
    };
  }
});

export const getPosts = query({
  handler: async (ctx) => {
    const posts = await ctx.db.query('posts').order('desc').collect();
    return Promise.all(
      posts.map(async (post) => ({
        ...post,
        imageUrl: post.imageId ? await ctx.storage.getUrl(post.imageId) : null
      }))
    );
  }
});

export const searchPosts = query({
  args: { query: v.string() },
  handler: async (ctx, { query }) => {
    const titleResults = await ctx.db
      .query('posts')
      .withSearchIndex('search_title', (q) => q.search('title', query))
      .take(20);

    const contentResults = await ctx.db
      .query('posts')
      .withSearchIndex('search_content', (q) => q.search('content', query))
      .take(20);

    // Merge and deduplicate by _id, preserving title-match priority
    const seen = new Set<string>();
    const merged = [];
    for (const post of [...titleResults, ...contentResults]) {
      if (!seen.has(post._id)) {
        seen.add(post._id);
        merged.push(post);
      }
    }

    return Promise.all(
      merged.map(async (post) => ({
        ...post,
        imageUrl: post.imageId ? await ctx.storage.getUrl(post.imageId) : null
      }))
    );
  }
});
