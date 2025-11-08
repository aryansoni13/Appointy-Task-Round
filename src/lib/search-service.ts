import { generateEmbedding } from './ai-service';
import Item from './models/item.model';
import { Types } from 'mongoose';
import { processNaturalQuery, buildMongoQuery, ContentType } from './query-processor';

export interface SearchResult {
  item: any;
  score: number;
}

export async function semanticSearch(
  query: string, 
  limit: number = 10, 
  additionalFilters: any = {}
): Promise<SearchResult[]> {
  try {
    const queryEmbedding = await generateEmbedding(query);
    
    // Build the aggregation pipeline
    const pipeline: any[] = [
      {
        $vectorSearch: {
          index: 'vector_index',
          path: 'embedding',
          queryVector: queryEmbedding,
          numCandidates: 100,
          limit: limit * 2,
          ...(Object.keys(additionalFilters).length > 0 && { filter: additionalFilters })
        },
      },
      {
        $project: {
          _id: 1,
          title: 1,
          content: 1,
          description: 1,
          aiTags: 1,
          author: 1,
          contentType: 1,
          createdAt: 1,
          score: { $meta: 'vectorSearchScore' },
        },
      },
      { $match: { score: { $gt: 0.4 } } }, // Slightly lower threshold for better recall
    ];

    // Apply additional filters if any
    if (Object.keys(additionalFilters).length > 0) {
      pipeline.push({ $match: additionalFilters });
    }

    // Final limit and sort
    pipeline.push(
      { $sort: { score: -1 } },
      { $limit: limit }
    );

    const results = await Item.aggregate(pipeline);

    return results.map(result => ({
      item: result,
      score: result.score,
    }));
  } catch (error) {
    console.error('Semantic search failed:', error);
    return [];
  }
}

export async function keywordSearch(
  query: string, 
  limit: number = 10,
  additionalFilters: any = {}
): Promise<SearchResult[]> {
  try {
    const searchTerms = query.split(' ').filter(term => term.length > 2);
    if (searchTerms.length === 0) return [];
    
    const regexPattern = searchTerms.map(term => new RegExp(term, 'i'));
    const keywordConditions = [
      { title: { $in: regexPattern } },
      { description: { $in: regexPattern } },
      { 'aiTags': { $in: regexPattern } },
      { content: { $regex: searchTerms.join('|'), $options: 'i' } }
    ];

    const matchStage: any = { $or: keywordConditions };
    
    // Merge with additional filters if any
    if (Object.keys(additionalFilters).length > 0) {
      if (additionalFilters.$or) {
        // Handle author filter which uses $or
        matchStage.$and = [
          { $or: keywordConditions },
          { $or: additionalFilters.$or }
        ];
        delete additionalFilters.$or;
      } else {
        matchStage.$and = [
          { $or: keywordConditions },
          additionalFilters
        ];
      }
    }

    const results = await Item.aggregate([
      { $match: matchStage },
      {
        $addFields: {
          score: {
            $add: [
              { $cond: [{ $regexMatch: { input: '$title', regex: searchTerms.join('|'), options: 'i' } }, 2, 0] },
              { $cond: [{ $regexMatch: { input: '$description', regex: searchTerms.join('|'), options: 'i' } }, 1.5, 0] },
              { $multiply: [
                0.5,
                { $size: {
                  $filter: {
                    input: '$aiTags',
                    as: 'tag',
                    cond: { $regexMatch: { input: '$$tag', regex: searchTerms.join('|'), options: 'i' } }
                  }
                }}
              ]}
            ]
          }
        }
      },
      { 
        $sort: { 
          score: -1, 
          createdAt: -1 
        } 
      },
      { $limit: limit }
    ]);

    return results.map(result => ({
      item: result,
      score: result.score,
    }));
  } catch (error) {
    console.error('Keyword search failed:', error);
    return [];
  }
}

export async function hybridSearch(
  query: string, 
  limit: number = 10,
  additionalFilters: any = {}
): Promise<SearchResult[]> {
  const [semanticResults, keywordResults] = await Promise.all([
    semanticSearch(query, limit * 2, additionalFilters), // Get more semantic results
    keywordSearch(query, limit * 2, additionalFilters)   // Get more keyword results
  ]);

  const resultsMap = new Map<string, SearchResult>();

  // Add semantic results first (higher initial weight)
  semanticResults.forEach(result => {
    resultsMap.set(result.item._id.toString(), {
      ...result,
      score: result.score * 1.2 // Boost semantic results slightly
    });
  });

  // Add keyword results, with special handling for duplicates
  keywordResults.forEach(result => {
    const id = result.item._id.toString();
    if (!resultsMap.has(id)) {
      resultsMap.set(id, result);
    } else {
      // If the result exists in both, boost its score
      const existing = resultsMap.get(id)!;
      resultsMap.set(id, {
        ...existing,
        score: (existing.score * 1.5) + (result.score * 0.5) // Weighted boost
      });
    }
  });

  // Sort by score and apply limit
  return Array.from(resultsMap.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export async function intelligentSearch(query: string, limit: number = 10): Promise<SearchResult[]> {
  // Process the natural language query
  const processed = await processNaturalQuery(query);
  const baseQuery = buildMongoQuery(processed);
  
  console.log('Processed query:', {
    original: query,
    processed,
    baseQuery
  });

  // If it's a semantic search, try that first
  if (processed.isSemantic) {
    try {
      const semanticResults = await semanticSearch(processed.searchText, limit * 2, baseQuery);
      if (semanticResults.length > 0) {
        return semanticResults.slice(0, limit);
      }
    } catch (error) {
      console.error('Semantic search failed, falling back to hybrid:', error);
    }
  }

  // Fall back to hybrid search
  return hybridSearch(processed.searchText, limit, baseQuery);
}
