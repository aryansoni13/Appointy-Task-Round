import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Item from '@/lib/models/item.model';
import { generateEmbedding } from '@/lib/ai-service';

export async function POST() {
  try {
    await dbConnect();
    
    // Sample data to seed
    const sampleItems = [
      {
        sourceType: 'text',
        contentType: 'article',
        title: 'Understanding Tokenization in NLP',
        description: 'Andrej Karpathy explains how tokenization works in modern language models and why it matters for AI.',
        rawText: 'Tokenization is the process of breaking down text into smaller units called tokens. Andrej Karpathy discusses how this fundamental step affects model performance.',
        author: 'Karpathy',
        aiTags: ['tokenization', 'NLP', 'AI', 'machine learning'],
      },
      {
        sourceType: 'text',
        contentType: 'note',
        title: 'My thoughts on AI Agents',
        description: 'Personal notes about the future of AI agents and their applications.',
        rawText: 'AI agents are becoming more sophisticated. They can now handle complex tasks autonomously.',
        aiTags: ['AI agents', 'automation', 'future tech'],
      },
      {
        sourceType: 'text',
        contentType: 'article',
        title: 'Machine Learning Best Practices',
        description: 'A comprehensive guide to ML best practices for production systems.',
        rawText: 'When building ML systems, always consider data quality, model monitoring, and continuous improvement.',
        aiTags: ['machine learning', 'best practices', 'production'],
      },
      {
        sourceType: 'text',
        contentType: 'paper',
        title: 'Attention Is All You Need',
        description: 'The groundbreaking paper that introduced the Transformer architecture.',
        rawText: 'The Transformer model relies entirely on attention mechanisms, dispensing with recurrence and convolutions.',
        author: 'Vaswani et al.',
        aiTags: ['transformers', 'attention', 'deep learning', 'paper'],
      },
      {
        sourceType: 'text',
        contentType: 'note',
        title: 'Quote about new beginnings',
        description: 'Inspirational quote I found about starting fresh.',
        rawText: 'Every new beginning comes from some other beginning\'s end. This reminds me to embrace change.',
        aiTags: ['quotes', 'inspiration', 'motivation'],
      }
    ];

    const itemsToInsert = [];

    // Generate embeddings for each item
    for (const item of sampleItems) {
      try {
        const embedding = await generateEmbedding(item.rawText);
        itemsToInsert.push({
          ...item,
          embedding,
          createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000) // Random date within last 30 days
        });
      } catch (error) {
        console.error('Error generating embedding:', error);
        // Use a dummy embedding if generation fails
        itemsToInsert.push({
          ...item,
          embedding: Array(768).fill(0), // Dummy embedding
          createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
        });
      }
    }

    // Insert items
    const result = await Item.insertMany(itemsToInsert);

    return NextResponse.json({
      success: true,
      message: `Successfully seeded ${result.length} items`,
      data: result
    });
  } catch (error) {
    console.error('Error seeding data:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to seed data',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
