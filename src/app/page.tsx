// src/app/page.tsx
'use client';

import { useRef } from 'react';
import { Dashboard } from '@/components/dashboard';
import { AddContentButton } from '@/components/AddContent/AddContentButton'; 
import { Toaster } from "@/components/ui/toaster"

export default function Home() {
  const dashboardRef = useRef<{ refreshItems: () => void }>(null);

  const handleItemAdded = () => {
    // Refresh the dashboard items when a new item is added
    dashboardRef.current?.refreshItems();
  };

  return (
    <main className="min-h-screen">
      <Dashboard ref={dashboardRef} />
      <AddContentButton onItemAdded={handleItemAdded} />
      <Toaster />
    </main>
  );
}