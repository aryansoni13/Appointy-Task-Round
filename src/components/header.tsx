'use client';

import type { FormEvent, Dispatch, SetStateAction } from 'react';
import { BrainCircuit, Loader2, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface AppHeaderProps {
  searchQuery: string;
  setSearchQuery: Dispatch<SetStateAction<string>>;
  handleSearch: (e: FormEvent) => void;
  isSearching: boolean;
}

export function AppHeader({
  searchQuery,
  setSearchQuery,
  handleSearch,
  isSearching,
}: AppHeaderProps) {
  const pathname = usePathname();
  const isFeaturesPage = pathname === '/features';

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 flex items-center space-x-6">
          <Link href="/" className="flex items-center space-x-2">
            <BrainCircuit className="h-6 w-6 text-primary" />
            <span className="hidden font-bold sm:inline-block">
              SynapseAI
            </span>
          </Link>
          {!isFeaturesPage && (
            <nav className="hidden md:flex items-center space-x-2">
              <Link href="/features">
                <Button variant="ghost" size="sm">
                  Features
                </Button>
              </Link>
            </nav>
          )}
        </div>
        
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          {!isFeaturesPage && (
            <form onSubmit={handleSearch} className="w-full max-w-lg flex items-center relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Ask about your memories..."
                className="pl-9 pr-16 w-full"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button 
                type="submit" 
                size="sm" 
                className="absolute right-1 top-1/2 -translate-y-1/2 h-8"
                disabled={isSearching}
              >
                {isSearching ? <Loader2 className="animate-spin" /> : 'Search'}
              </Button>
            </form>
          )}
          {isFeaturesPage && (
            <Link href="/">
              <Button variant="default" size="sm">
                Go to Dashboard
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
