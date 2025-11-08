import { NextResponse } from 'next/server';
import { simpleSearch } from '@/lib/search-simple';

export async function POST(request: Request) {
  try {
    const { query, limit = 20 } = await request.json();

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Search query is required' },
        { status: 400 }
      );
    }

    console.log('Searching for:', query);
    const results = await simpleSearch(query, Number(limit));
    console.log(`Found ${results.length} results`);

    return NextResponse.json({
      success: true,
      data: results,
      meta: {
        query,
        count: results.length,
        hasResults: results.length > 0
      }
    });

  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to perform search',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
