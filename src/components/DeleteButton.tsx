'use client';

import { Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { useState } from 'react';

interface DeleteButtonProps {
  onDelete?: (() => Promise<void> | void) | any;
}

export function DeleteButton({ onDelete }: DeleteButtonProps) {
  // If no onDelete is provided or it's not a function, don't render the button
  if (!onDelete || typeof onDelete !== 'function') return null;
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      // Guard again at call-time to avoid runtime errors
      if (typeof onDelete === 'function') {
        await onDelete();
      } else {
        console.warn('DeleteButton: onDelete is not a function', onDelete);
      }
    } catch (error) {
      console.error('Error deleting item:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Button
      variant="destructive"
      size="icon"
      onClick={handleDelete}
      disabled={isDeleting}
      className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-2 right-2"
    >
      <Trash2 className="h-4 w-4" />
      <span className="sr-only">Delete</span>
    </Button>
  );
}