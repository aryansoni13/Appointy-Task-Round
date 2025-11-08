import { type IItem } from '@/lib/models/item.model';
import { ItemCard } from '@/components/item-card';
import { FileSearch, Save } from 'lucide-react';

interface ItemGridProps {
  items: IItem[];
  isSearchResults?: boolean;
  searchQuery?: string;
}

export function ItemGrid({ items, isSearchResults, searchQuery }: ItemGridProps) {
  if (!items || items.length === 0) {
    return (
      <div className="text-center py-20">
        {isSearchResults ? (
          <>
            <div className="mx-auto w-12 h-12 rounded-full bg-muted/20 flex items-center justify-center mb-4">
              <FileSearch className="w-6 h-6 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-semibold">No results found</h2>
            <p className="text-muted-foreground mt-2">
              {searchQuery 
                ? `No items found for "${searchQuery}"`
                : "Try adjusting your search query"}
            </p>
          </>
        ) : (
          <>
            <div className="mx-auto w-12 h-12 rounded-full bg-muted/20 flex items-center justify-center mb-4">
              <Save className="w-6 h-6 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-semibold">Nothing here yet</h2>
            <p className="text-muted-foreground mt-2">Save something to get started!</p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      <div className="sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-6 space-y-6">
        {items.map((item) => (
          <div key={item._id.toString()} className="break-inside-avoid">
            <ItemCard item={item} />
          </div>
        ))}
      </div>
    </div>
  );
}
