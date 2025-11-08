import { NextResponse } from 'next/server';
import { processAndSaveItem } from '@/lib/ai-pipeline';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { url, text, imageBase64, metadata } = body;

    if (!url && !text && !imageBase64) {
      return NextResponse.json({ message: 'Content required. Provide a URL, text, or image.' }, { status: 400 });
    }

    const savedItem = await processAndSaveItem({ url, text, imageBase64, metadata });
    
    return NextResponse.json({ message: 'Content saved successfully', item: savedItem }, { status: 201 });
  } catch (error) {
    console.error('Error saving content:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({ message: 'Failed to save content', error: errorMessage }, { status: 500 });
  }
}
