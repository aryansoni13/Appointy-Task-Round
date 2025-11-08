import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { type IItem } from '@/lib/models/item.model';
import { Globe } from 'lucide-react';
import { DeleteButton } from '../DeleteButton';

export function ArticleCard({ item, onDelete }: { item: IItem; onDelete?: () => Promise<void> | void }) {
  const { title, aiSummary, aiTags, sourceUrl, faviconUrl, imageUrl } = item;
  const displayUrl = sourceUrl ? new URL(sourceUrl).hostname : '';

  return (
    <Card className="group relative flex flex-col h-full hover:shadow-lg transition-shadow duration-300">
      {onDelete && <DeleteButton onDelete={onDelete} />}
      {imageUrl && (
        <div className="relative w-full aspect-video">
          <Image
            src={imageUrl}
            alt={title}
            fill
            className="object-cover rounded-t-lg"
            data-ai-hint="article image"
          />
        </div>
      )}
      <CardHeader>
        <CardTitle className="text-lg leading-snug">{title}</CardTitle>
        <div className="flex items-center gap-2 text-sm text-muted-foreground pt-1">
          {faviconUrl ? (
            <Image src={faviconUrl} alt={`${displayUrl} favicon`} width={16} height={16} className="rounded" />
          ) : <Globe className="w-4 h-4" />}
          <span>{displayUrl}</span>
        </div>
      </CardHeader>
      <CardContent className="flex-grow text-sm text-muted-foreground">
        <p>{aiSummary}</p>
      </CardContent>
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
