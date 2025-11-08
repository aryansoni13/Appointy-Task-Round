'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { SearchBar } from '@/components/search/SearchBar';
import { ItemGrid } from '@/components/item-grid';

export default function SearchPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(!!query);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!query) return;

    const search = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const response = await fetch('/api/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, limit: 20 }),
        });

        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || 'Failed to fetch search results');
        }

        setResults(data.data || []);
      } catch (err) {
        console.error('Search error:', err);
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    search();
  }, [query]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center">Search</h1>
        
        <div className="mb-8">
          <SearchBar initialQuery={query} />
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="p-6 border rounded-lg animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-4 mb-4 text-sm text-red-700 bg-red-100 rounded-lg">
            Error: {error}
          </div>
        ) : query ? (
          <div>
            {results.length > 0 && (
              <p className="text-sm text-gray-500 mb-4">
                Found {results.length} result{results.length !== 1 ? 's' : ''} for "{query}"
              </p>
            )}
            <ItemGrid 
              items={results} 
              isSearchResults={true} 
              searchQuery={query} 
            />
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600">Enter a search term to find content</p>
            <p className="text-sm text-gray-500 mt-2">Try searching for articles, notes, or any saved content</p>
          </div>
        )}
      </div>
    </div>
  );
}
