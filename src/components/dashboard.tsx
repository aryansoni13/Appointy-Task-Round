'use client';

import { useState, useEffect, type FormEvent, forwardRef, useImperativeHandle } from 'react';
import { AppHeader } from '@/components/header';
import { ItemGrid } from '@/components/item-grid';
import { type IItem } from '@/lib/models/item.model';
import { Skeleton } from './ui/skeleton';
import { useToast } from '@/components/ui/use-toast';

export interface DashboardRef {
  refreshItems: () => void;
}

export const Dashboard = forwardRef<DashboardRef>((props, ref) => {
  const [items, setItems] = useState<IItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const { toast } = useToast();

  const fetchItems = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/items');
      if (!response.ok) {
        throw new Error('Failed to fetch items');
      }
      const data = await response.json();
      setItems(data);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Could not fetch your saved items. Please try again later.",
      })
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  // Expose refreshItems method to parent component
  useImperativeHandle(ref, () => ({
    refreshItems: fetchItems
  }));

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    
    if (!query) {
      fetchItems(); // Reset to all items if search is cleared
      return;
    }

    setIsSearching(true);
    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          query,
          // You can add filters here if needed
          // filters: { contentType: 'article' }
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Search request failed');
      }

      if (!data.success) {
        throw new Error(data.error || 'Search returned no results');
      }

      // Set the items from the response data
      setItems(data.data || []);
      
      // Show a toast if no results were found
      if (data.data.length === 0) {
        toast({
          title: "No results found",
          description: `No items match "${query}"`,
        });
      }
      
    } catch (error) {
      console.error('Search error:', error);
      toast({
        variant: "destructive",
        title: "Search Error",
        description: error instanceof Error ? error.message : "Could not perform search. Please try again.",
      });
    } finally {
      setIsSearching(false);
    }
  };
  
  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 p-4 md:p-6">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="h-40 w-full rounded-lg" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
          </div>
        </div>
      ))}
    </div>
  );


  return (
    <div className="flex flex-col h-full">
      <AppHeader
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        handleSearch={handleSearch}
        isSearching={isSearching}
      />
      <main className="flex-grow">
        {isLoading ? <LoadingSkeleton /> : <ItemGrid items={items} />}
      </main>
    </div>
  );
});

Dashboard.displayName = 'Dashboard';
