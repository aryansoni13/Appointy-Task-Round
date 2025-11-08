import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { type IItem } from '@/lib/models/item.model';
import { DeleteButton } from '../DeleteButton';

export function ImageCard({ item, onDelete }: { item: IItem; onDelete?: () => Promise<void> | void }) {
  const { title, rawText, aiTags, imageBase64, imageUrl } = item;
  const imageSrc = imageBase64 ? `data:image/jpeg;base64,${imageBase64}` : imageUrl;

  return (
    <Card className="group relative flex flex-col h-full hover:shadow-lg transition-shadow duration-300">
      {onDelete && <DeleteButton onDelete={onDelete} />}
      {imageSrc && (
        <div className="relative w-full aspect-square">
          <Image
            src={imageSrc}
            alt={title}
            fill
            className="object-contain rounded-t-lg bg-black/10 dark:bg-white/10"
            data-ai-hint="saved image"
          />
        </div>
      )}
      {rawText && (
        <CardContent className="flex-grow text-sm text-muted-foreground pt-4">
          <p className="italic whitespace-pre-wrap font-mono text-xs">{rawText}</p>
        </CardContent>
      )}
      <CardFooter>
        <div className="flex flex-wrap gap-2">
          {(aiTags || []).slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>
      </CardFooter>
    </Card>
  );
}
