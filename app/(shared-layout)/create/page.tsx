'use client';
import { Button } from '@/app/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/app/components/ui/card';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel
} from '@/app/components/ui/field';
import { Input } from '@/app/components/ui/input';
import { Textarea } from '@/app/components/ui/textarea';
import { BlogPostData, BlogPostSchema } from '@/app/schemas/blog';
import { api } from '@/convex/_generated/api';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from 'convex/react';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/dist/client/components/navigation';
import { useTransition } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';

export default function Create() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const mutation = useMutation(api.posts.createPost);

  const { handleSubmit, control, setValue } = useForm<BlogPostData>({
    resolver: zodResolver(BlogPostSchema),
    defaultValues: {
      title: '',
      content: ''
    }
  });

  const onSubmit = (data: BlogPostData) => {
    startTransition(async () => {
      try {
        await mutation(data);
        setValue('title', '');
        setValue('content', '');
        toast.success('Post created successfully');
        router.push('/blog');
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 'Failed to create post'
        );
      }
    });
  };

  return (
    <div className='py-12'>
      <div className='text-center mb-12'>
        <h1 className='text-4xl font-extrabold tracking-tight sm:text-5xl'>
          Create Post
        </h1>
        <p className='mt-4 text-muted-foreground'>
          Create your own blog article.
        </p>
      </div>

      <Card className='w-full max-w-2xl mx-auto'>
        <CardHeader>
          <CardTitle>New Post</CardTitle>
          <CardDescription>
            This is where the form to create a new blog post will go.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
              <Controller
                name='title'
                control={control}
                render={({ field, fieldState }) => {
                  return (
                    <Field key={field.name}>
                      <FieldLabel>Title</FieldLabel>
                      <Input {...field} />
                      {fieldState.error && (
                        <FieldError>{fieldState.error.message}</FieldError>
                      )}
                    </Field>
                  );
                }}
              />

              <Controller
                name='content'
                control={control}
                render={({ field, fieldState }) => {
                  return (
                    <Field key={field.name}>
                      <FieldLabel>Content</FieldLabel>
                      <Textarea {...field} />
                      {fieldState.error && (
                        <FieldError>{fieldState.error.message}</FieldError>
                      )}
                    </Field>
                  );
                }}
              />

              <Button
                type='submit'
                className={
                  isPending ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                }
                disabled={isPending}
              >
                {isPending ? (
                  <>
                    <Loader2 className='animate-spin' />
                    <span className='sr-only'>Creating post...</span>
                  </>
                ) : (
                  'Create Post'
                )}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
