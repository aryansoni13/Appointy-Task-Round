'use server';

import { 
  classifyContent, 
  extractMetadata, 
  generateAiTags, 
  generateEmbedding, 
  summarizeContent,
  generateText
} from './ai-service';
import dbConnect from './mongodb';
import Item, { type IItem, type ContentType } from './models/item.model';

export interface SearchClassification {
  contentType?: ContentType;
  timeRange?: 'today' | 'week' | 'month' | 'year';
  searchType: 'semantic' | 'keyword';
  intent: string;
}

interface SaveItemInput {
  url?: string;
  text?: string;
  imageBase64?: string;
  metadata?: Record<string, any>;
}

export async function processAndSaveItem(input: SaveItemInput): Promise<IItem> {
  await dbConnect();

  const { url, text, imageBase64, metadata } = input;
  let sourceType: 'url' | 'text' | 'image' = 'text';
  let contentForProcessing = text || '';
  let rawText = text;

  if (url) {
    sourceType = 'url';
    // Try to fetch the page content so embeddings and summaries use real text
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'synapse-bot/1.0 (+https://example.com)' } });
      if (res.ok) {
        const html = await res.text();
        // crude extraction: remove scripts/styles and extract body text
        const cleaned = html
          .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, ' ')
          .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, ' ');

        // Extract meta title and description if present
        const titleMatch = cleaned.match(/<title>([\s\S]*?)<\/title>/i);
        const metaDescMatch = cleaned.match(/<meta[^>]*name=(?:"|')description(?:"|')[^>]*content=(?:"|')([^"']*)(?:"|')/i) ||
          cleaned.match(/<meta[^>]*content=(?:"|')([^"']*)(?:"|')[^>]*name=(?:"|')description(?:"|')/i);

        const pageTitle = titleMatch ? titleMatch[1].trim() : undefined;
        const pageDescription = metaDescMatch ? metaDescMatch[1].trim() : undefined;

        // Strip remaining tags to get plain text
        const textOnly = cleaned.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

        contentForProcessing = textOnly || url;
        rawText = textOnly || url;

        // attach to metadata if user didn't pass title/description
        if (!metadata) {
          // ensure metadata object exists
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (input as any).metadata = {};
        }
        if (pageTitle && !(metadata && metadata.title)) {
          (input as any).metadata = { ...(metadata || {}), title: pageTitle };
        }
        if (pageDescription && !(metadata && metadata.description)) {
          (input as any).metadata = { ...(input as any).metadata, description: pageDescription };
        }
      } else {
        // fallback to url string
        contentForProcessing = url;
        rawText = url;
      }
    } catch (err) {
      console.warn('Failed to fetch page for embedding, falling back to URL:', err);
      contentForProcessing = url;
      rawText = url;
    }
  } else if (imageBase64) {
    sourceType = 'image';
    contentForProcessing = 'An uploaded image that may contain text.';
    // In a real scenario, you would run OCR here to get text.
    // We'll simulate this by assuming some OCR text might be passed in `text`.
    rawText = text || 'Image content';
  }
  
  // 1. Classify content
  const classification = await classifyContent(contentForProcessing);
  const contentType = classification.type as ContentType;

  // 2. Extract metadata
  const extractedMeta = await extractMetadata(contentForProcessing, contentType);
  
  // 3. Summarize, Tag, and Embed
  const contentForEmbedding = rawText || contentForProcessing;
  const [summaryResult, tagsResult, embeddingResult] = await Promise.all([
    summarizeContent(contentForEmbedding),
    generateAiTags(contentForEmbedding),
    generateEmbedding(contentForEmbedding),
  ]);

  const newItemData = {
    sourceType,
    sourceUrl: url,
    text: text,
    imageBase64: imageBase64,
    metadata: metadata,
    rawText: rawText,
    
    contentType: contentType,
    title: metadata?.title || extractedMeta.title || 'Untitled',
    description: metadata?.description || extractedMeta.description,
    
  aiSummary: summaryResult.summary,
  aiTags: metadata?.tags || tagsResult.ai_tags || [],
  // generateEmbedding returns a number[]; store it directly
  embedding: Array.isArray(embeddingResult) ? embeddingResult : (embeddingResult.embedding || []),
    
    imageUrl: extractedMeta.imageUrl,
    faviconUrl: extractedMeta.faviconUrl,
    author: extractedMeta.author,
    price: extractedMeta.price,
  };

  const newItem = new Item(newItemData);
  await newItem.save();
  return newItem;
}

export async function classifySearchQuery(query: string): Promise<SearchClassification> {
  try {
    const prompt = `Analyze the following search query and classify it. Respond in JSON format with the following fields:
    - contentType: one of ['article', 'note', 'image', 'video', 'product', 'link', 'unknown'] or undefined if not specified
    - timeRange: one of ['today', 'week', 'month', 'year'] or undefined if not specified
    - searchType: 'semantic' for conceptual searches, 'keyword' for specific lookups
    - intent: a brief description of the user's intent

    Query: "${query}"
    
    Example response for "pictures from my trip to Japan last year":
    {
      "contentType": "image",
      "timeRange": "year",
      "searchType": "semantic",
      "intent": "Find vacation photos from Japan"
    }`;

    const response = await generateText(prompt);
    // Extract JSON from the response (in case the model includes extra text)
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as SearchClassification;
    }
    
    // Default fallback
    return {
      searchType: 'semantic',
      intent: 'general search'
    };
  } catch (error) {
    console.error('Error classifying search query:', error);
    return {
      searchType: 'semantic',
      intent: 'general search'
    };
  }
}

export async function findSimilarItems(query: string, baseQuery: any = {}) {
  try {
    // First try to find items with similar tags or related content
    const keywordQuery = {
      $or: [
        { 'aiTags': { $regex: query.split(' ')[0], $options: 'i' } },
        { 'description': { $regex: query.split(' ')[0], $options: 'i' } }
      ],
      ...baseQuery
    };
    
    const similarItems = await Item.find(keywordQuery)
      .sort({ createdAt: -1 })
      .limit(10);
      
    if (similarItems.length > 0) {
      return similarItems;
    }
    
    // If no similar items found, return most recent items
    return Item.find(baseQuery)
      .sort({ createdAt: -1 })
      .limit(5);
  } catch (error) {
    console.error('Error finding similar items:', error);
    return [];
  }
}

export async function enhanceSearchResults(query: string, items: IItem[]) {
  if (!genAI || items.length === 0) return items;
  
  try {
    const prompt = `The user searched for "${query}" and got these results. 
    Rank them by relevance to the query, with the most relevant first. 
    Return only the array of IDs in order of relevance.
    
    Results:
    ${items.map((item, i) => `${i + 1}. ${item.title} (ID: ${item._id})`).join('\n')}
    
    Return only a JSON array of IDs in order of relevance.`;
    
    const response = await generateText(prompt);
    const orderedIds = JSON.parse(response) as string[];
    
    // Reorder items based on the AI's ranking
    const itemMap = new Map(items.map(item => [item._id.toString(), item]));
    return orderedIds
      .map(id => itemMap.get(id))
      .filter((item): item is IItem => item !== undefined);
  } catch (error) {
    console.error('Error enhancing search results:', error);
    return items; // Return original order if enhancement fails
  }
}
