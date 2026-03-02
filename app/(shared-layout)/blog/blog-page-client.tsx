'use client';

import { useState, type ReactNode } from 'react';
import BlogSearch, { SearchBar } from '@/app/components/web/blog-search';

export default function BlogPageClient({ children }: { children: ReactNode }) {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <>
      <SearchBar
        value={searchTerm}
        onChange={setSearchTerm}
        onClear={() => setSearchTerm('')}
      />

      {searchTerm.trim() ? <BlogSearch searchTerm={searchTerm} /> : children}
    </>
  );
}
