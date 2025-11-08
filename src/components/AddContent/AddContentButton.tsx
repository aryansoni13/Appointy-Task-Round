// src/components/AddContent/AddContentButton.tsx
"use client";

import { useState } from "react";
import { Plus, X, Link as LinkIcon, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { saveItem } from "@/lib/api/items";

interface AddContentButtonProps {
  onItemAdded?: () => void;
}

export function AddContentButton({ onItemAdded }: AddContentButtonProps) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("link");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    setIsSubmitting(true);
    try {
      await saveItem({
        type: activeTab as "link" | "image",
        url: data.url as string,
        title: data.title as string,
        description: data.description as string,
        tags: (data.tags as string)?.split(",").map((tag) => tag.trim()),
        file: data.file as File,
      });

      toast({
        title: "Success",
        description: "Content added successfully!",
      });
      setOpen(false);
      
      // Call the callback to refresh items in parent component
      if (onItemAdded) {
        onItemAdded();
      } else {
        // Fallback to page reload if no callback provided
        window.location.reload();
      }
    } catch (error) {
      console.error("Error saving item:", error);
      toast({
        title: "Error",
        description: "Failed to add content. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="fixed bottom-8 right-8 rounded-full h-14 w-14">
          <Plus className="h-6 w-6" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add New Content</DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="link">
              <LinkIcon className="h-4 w-4 mr-2" />
              Add Link
            </TabsTrigger>
            <TabsTrigger value="image">
              <ImageIcon className="h-4 w-4 mr-2" />
              Upload Image
            </TabsTrigger>
          </TabsList>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <TabsContent value="link" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="url">URL</Label>
                <Input
                  id="url"
                  name="url"
                  type="url"
                  placeholder="https://example.com"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="title">Title (Optional)</Label>
                <Input
                  id="title"
                  name="title"
                  type="text"
                  placeholder="Enter a title"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Add a description"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input
                  id="tags"
                  name="tags"
                  type="text"
                  placeholder="ai, machine learning, research"
                />
              </div>
            </TabsContent>

            <TabsContent value="image" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="file">Upload Image</Label>
                <Input
                  id="file"
                  name="file"
                  type="file"
                  accept="image/*"
                  required={activeTab === "image"}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="imageTitle">Title (Optional)</Label>
                <Input
                  id="imageTitle"
                  name="title"
                  type="text"
                  placeholder="Enter a title for the image"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="imageDescription">Description (Optional)</Label>
                <Textarea
                  id="imageDescription"
                  name="description"
                  placeholder="Add a description"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="imageTags">Tags (comma separated)</Label>
                <Input
                  id="imageTags"
                  name="tags"
                  type="text"
                  placeholder="photo, nature, landscape"
                />
              </div>
            </TabsContent>

            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
