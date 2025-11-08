import { generateText } from './ai-service';

export type ContentType = 'article' | 'note' | 'image' | 'video' | 'bookmark' | 'paper' | 'other';

export interface ProcessedQuery {
  intent: string;
  filters: {
    contentType?: ContentType;
    timeRange?: 'day' | 'week' | 'month' | 'year' | 'custom';
    startDate?: string;
    endDate?: string;
    author?: string;
    tags?: string[];
  };
  searchText: string;
  isSemantic: boolean;
}

export async function processNaturalQuery(query: string): Promise<ProcessedQuery> {
  const prompt = `Analyze this search query and extract structured information. Return JSON with:
  - intent: The user's main goal (e.g., "find quote", "research topic", "find notes about")
  - filters: Object with optional fields:
    - contentType: "article" | "note" | "image" | "video" | "bookmark" | "paper" | "other"
    - timeRange: "day" | "week" | "month" | "year" | "custom"
    - startDate: ISO date string if custom range
    - endDate: ISO date string if custom range
    - author: string if mentioned
    - tags: string[] if mentioned
  - searchText: The main search text with filters removed
  - isSemantic: boolean indicating if this is a semantic search

  Query: "${query}"

  Example response for "what Karpathy said about tokenization in that paper":
  {
    "intent": "find quote",
    "filters": {
      "contentType": "paper",
      "author": "Karpathy"
    },
    "searchText": "tokenization",
    "isSemantic": true
  }

  Example response for "articles about AI agents I saved last month":
  {
    "intent": "find articles",
    "filters": {
      "contentType": "article",
      "timeRange": "month"
    },
    "searchText": "AI agents",
    "isSemantic": true
  }`;

  try {
    const response = await generateText(prompt);
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as ProcessedQuery;
    }
    throw new Error('Failed to parse AI response');
  } catch (error) {
    console.error('Error processing natural query:', error);
    // Fallback to simple search
    return {
      intent: 'search',
      filters: {},
      searchText: query,
      isSemantic: true
    };
  }
}

export function buildMongoQuery(processed: ProcessedQuery) {
  const query: any = {};

  // Apply content type filter
  if (processed.filters.contentType) {
    query.contentType = processed.filters.contentType;
  }

  // Apply time range filter
  if (processed.filters.timeRange) {
    const now = new Date();
    const timeMap: Record<string, Date> = {
      day: new Date(now.setDate(now.getDate() - 1)),
      week: new Date(now.setDate(now.getDate() - 7)),
      month: new Date(now.getMonth() - 1, now.getDate()),
      year: new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
    };

    if (processed.filters.timeRange === 'custom' && processed.filters.startDate) {
      query.createdAt = { $gte: new Date(processed.filters.startDate) };
      if (processed.filters.endDate) {
        query.createdAt.$lte = new Date(processed.filters.endDate);
      }
    } else if (timeMap[processed.filters.timeRange]) {
      query.createdAt = { $gte: timeMap[processed.filters.timeRange] };
    }
  }

  // Apply author filter
  if (processed.filters.author) {
    query.$or = [
      { author: { $regex: processed.filters.author, $options: 'i' } },
      { 'metadata.author': { $regex: processed.filters.author, $options: 'i' } }
    ];
  }

  // Apply tags filter
  if (processed.filters.tags?.length) {
    query.aiTags = { $in: processed.filters.tags.map(tag => new RegExp(tag, 'i')) };
  }

  return query;
}
