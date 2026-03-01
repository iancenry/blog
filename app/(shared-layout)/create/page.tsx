'use client';
import { createPostAction } from '@/app/api/actions';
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
import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, Loader2, X } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState, useTransition } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';

export default function Create() {
  const [isPending, startTransition] = useTransition();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { handleSubmit, control, setValue } = useForm<BlogPostData>({
    resolver: zodResolver(BlogPostSchema),
    defaultValues: {
      title: '',
      content: '',
      imageId: undefined
    }
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setSelectedFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onSubmit = async (data: BlogPostData) => {
    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append('title', data.title);
        formData.append('content', data.content);
        if (selectedFile) {
          formData.append('image', selectedFile);
        }

        await createPostAction(formData);
        setValue('title', '');
        setValue('content', '');
        setSelectedFile(null);
        setImagePreview(null);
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

              <Field>
                <FieldLabel>Image (optional)</FieldLabel>
                <Input
                  aria-invalid={!!imagePreview}
                  ref={fileInputRef}
                  type='file'
                  accept='image/*'
                  onChange={handleImageChange}
                  className='hidden'
                />
                {imagePreview ? (
                  <div className='relative w-full h-48 rounded-md overflow-hidden'>
                    <Image
                      src={imagePreview}
                      alt='Preview'
                      fill
                      className='object-cover'
                    />
                    <button
                      type='button'
                      onClick={removeImage}
                      className='absolute top-2 right-2 bg-destructive text-white rounded-full p-1 hover:opacity-80'
                    >
                      <X className='h-4 w-4' />
                    </button>
                  </div>
                ) : (
                  <button
                    type='button'
                    onClick={() => fileInputRef.current?.click()}
                    className='w-full h-48 border-2 border-dashed border-border rounded-md flex flex-col items-center justify-center gap-2 hover:border-primary transition-colors cursor-pointer'
                  >
                    <ImagePlus className='h-8 w-8 text-muted-foreground' />
                    <span className='text-sm text-muted-foreground'>
                      Click to upload an image
                    </span>
                  </button>
                )}
              </Field>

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
