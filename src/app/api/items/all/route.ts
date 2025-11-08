import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Item from '@/lib/models/item.model';

export async function GET() {
  try {
    await dbConnect();
    
    // Get all items with basic info
    const items = await Item.find({})
      .select('title description contentType author aiTags createdAt')
      .sort({ createdAt: -1 })
      .limit(100);
    
    return NextResponse.json({
      success: true,
      count: items.length,
      data: items
    });
  } catch (error) {
    console.error('Error fetching items:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch items',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
