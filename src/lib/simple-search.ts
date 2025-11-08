import mongoose from 'mongoose';
import Item from './models/item.model';

export interface SearchResult {
  _id: string;
  title: string;
  description?: string;
  contentType: string;
  snippet?: string;
  createdAt: string;
}

export async function simpleSearch(query: string, limit: number = 20): Promise<SearchResult[]> {
  if (!mongoose.connection.readyState) {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/myrepo');
  }
  
  if (!query?.trim()) {
    return [];
  }

  try {
    const searchRegex = new RegExp(query, 'i');

    const results = await Item.find({
      $or: [
        { title: searchRegex },
        { description: searchRegex },
        { rawText: searchRegex }
      ]
    })
    .select('title description contentType rawText createdAt')
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

    return results.map(result => ({
      _id: result._id.toString(),
      title: result.title,
      description: result.description,
      contentType: result.contentType,
      snippet: createSnippet(result.rawText || result.description || result.title, query),
      createdAt: result.createdAt.toISOString()
    }));
  } catch (error) {
    console.error('Search error:', error);
    throw error;
  }
}

function createSnippet(content: string, query: string): string {
  if (!content) return '';
  
  const index = content.toLowerCase().indexOf(query.toLowerCase());
  if (index !== -1) {
    const start = Math.max(0, index - 50);
    const end = Math.min(content.length, index + query.length + 50);
    return `${start > 0 ? '... ' : ''}${content.slice(start, end)}${end < content.length ? ' ...' : ''}`;
  }
  
  return content.slice(0, 100) + (content.length > 100 ? ' ...' : '');
}
}
}