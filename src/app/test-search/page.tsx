'use client';

import { useEffect, useState } from 'react';

interface Item {
  _id: string;
  title: string;
  description?: string;
  contentType: string;
  author?: string;
  aiTags: string[];
  createdAt: string;
}

export default function TestSearchPage() {
  const [allItems, setAllItems] = useState<Item[]>([]);
  const [searchResults, setSearchResults] = useState<Item[]>([]);
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all items on load
  useEffect(() => {
    const fetchAllItems = async () => {
      try {
        const response = await fetch('/api/items/all');
        const data = await response.json();
        if (data.success) {
          setAllItems(data.data);
        }
      } catch (err) {
        console.error('Error fetching items:', err);
      }
    };
    fetchAllItems();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, limit: 20 }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Search failed');
      }

      setSearchResults(data.data || []);
    } catch (err) {
      console.error('Search error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Test Search Functionality</h1>

      {/* Search Form */}
      <div className="mb-8 p-6 bg-white rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Search Your Data</h2>
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try: 'articles about AI', 'notes from last month', 'what [author] said about [topic]'"
            className="flex-1 p-3 border rounded-lg"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {/* Example Queries */}
        <div className="mt-4">
          <p className="text-sm text-gray-600 mb-2">Try these example queries:</p>
          <div className="flex flex-wrap gap-2">
            {[
              'articles about AI',
              'notes from last month',
              'images I saved',
              'tokenization',
              'machine learning papers'
            ].map((example) => (
              <button
                key={example}
                onClick={() => setQuery(example)}
                className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-full"
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Search Results */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700">Error: {error}</p>
        </div>
      )}

      {query && !isLoading && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">
            Search Results ({searchResults.length})
          </h2>
          {searchResults.length > 0 ? (
            <div className="space-y-4">
              {searchResults.map((item) => (
                <div key={item._id} className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h3 className="font-semibold text-lg">{item.title}</h3>
                  {item.description && (
                    <p className="text-gray-600 mt-1">{item.description}</p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2 text-sm">
                    <span className="px-2 py-1 bg-blue-100 rounded">
                      {item.contentType}
                    </span>
                    {item.author && (
                      <span className="px-2 py-1 bg-purple-100 rounded">
                        by {item.author}
                      </span>
                    )}
                    {item.aiTags?.slice(0, 3).map((tag) => (
                      <span key={tag} className="px-2 py-1 bg-gray-100 rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No results found for "{query}"</p>
          )}
        </div>
      )}

      {/* All Items */}
      <div>
        <h2 className="text-xl font-semibold mb-4">
          All Items in Database ({allItems.length})
        </h2>
        {allItems.length > 0 ? (
          <div className="space-y-4">
            {allItems.map((item) => (
              <div key={item._id} className="p-4 bg-gray-50 border rounded-lg">
                <h3 className="font-semibold text-lg">{item.title}</h3>
                {item.description && (
                  <p className="text-gray-600 mt-1">{item.description}</p>
                )}
                <div className="mt-2 flex flex-wrap gap-2 text-sm">
                  <span className="px-2 py-1 bg-blue-100 rounded">
                    {item.contentType}
                  </span>
                  {item.author && (
                    <span className="px-2 py-1 bg-purple-100 rounded">
                      by {item.author}
                    </span>
                  )}
                  {item.aiTags?.slice(0, 3).map((tag) => (
                    <span key={tag} className="px-2 py-1 bg-gray-100 rounded">
                      {tag}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {new Date(item.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center bg-gray-50 rounded-lg">
            <p className="text-gray-500 mb-2">No items found in database</p>
            <p className="text-sm text-gray-400">
              Add some items first to test the search functionality
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
