import { type IItem } from '@/lib/models/item.model';
import { ArticleCard } from './item-card-variants/article-card';
import { DefaultCard } from './item-card-variants/default-card';
import { ImageCard } from './item-card-variants/image-card';
import { NoteCard } from './item-card-variants/note-card';

export function ItemCard({ item }: { item: IItem }) {
  switch (item.contentType) {
    case 'article':
    case 'product':
    case 'video':
      return <ArticleCard item={item} />;
    case 'note':
      return <NoteCard item={item} />;
    case 'image':
      return <ImageCard item={item} />;
    case 'link':
    default:
      return <DefaultCard item={item} />;
  }
}
