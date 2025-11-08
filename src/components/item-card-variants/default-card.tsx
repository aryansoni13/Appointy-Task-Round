import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { type IItem } from '@/lib/models/item.model';
import { Link2 } from 'lucide-react';
import { DeleteButton } from '../DeleteButton';

export function DefaultCard({ item, onDelete }: { item: IItem; onDelete?: () => Promise<void> | void }) {
  return (
    <Card className="group relative flex flex-col h-full hover:shadow-lg transition-shadow duration-300">
      {onDelete && <DeleteButton onDelete={onDelete} />}
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
            <Link2 className="w-5 h-5 text-muted-foreground" />
            {item.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-grow text-sm text-muted-foreground">
        <p>{item.aiSummary || item.description || "No summary available."}</p>
        {item.sourceUrl && (
          <a 
            href={item.sourceUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-primary hover:underline mt-2 block break-all"
          >
            {item.sourceUrl}
          </a>
        )}
      </CardContent>
      <CardFooter>
        <div className="flex flex-wrap gap-2">
          {(item.aiTags || []).slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
        </div>
      </CardFooter>
    </Card>
  );
}
