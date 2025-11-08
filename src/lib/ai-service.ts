'use server';

import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GOOGLE_API_KEY;
if (!apiKey) {
  console.warn('GOOGLE_API_KEY not found. AI features will not work.');
}

const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

// Simple text generation helper
export async function generateText(prompt: string): Promise<string> {
  if (!genAI) {
    throw new Error('Google AI API key not configured');
  }
  
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
  const result = await model.generateContent(prompt);
  const response = await result.response;
  return response.text();
}

// Generate embedding
export async function generateEmbedding(content: string): Promise<number[]> {
  if (!genAI) {
    // Return placeholder embedding if API key not configured
    return Array(768).fill(0.1);
  }
  
  try {
    const model = genAI.getGenerativeModel({ model: 'text-embedding-004' });
    const result = await model.embedContent(content);
    // The embedding is in result.embedding.values
    const embedding = result.embedding?.values || result.embedding;
    if (Array.isArray(embedding)) {
      return embedding;
    }
    // Fallback to placeholder
    return Array(768).fill(0.1);
  } catch (error) {
    console.error('Embedding generation failed:', error);
    // Return placeholder on error
    return Array(768).fill(0.1);
  }
}

// Classify content
export async function classifyContent(content: string): Promise<{ type: string }> {
  if (!genAI) {
    // Default classification
    return { type: 'unknown' };
  }
  
  const prompt = `You are an expert content classifier. Classify the following content into one of these categories: 'article', 'note', 'image', 'video', 'product', 'link', 'unknown'.

Rules:
- URL to article/blog/news = 'article'
- Personal note or text block = 'note'
- Image description = 'image'
- Video URL (YouTube, Vimeo) = 'video'
- Shopping/product URL = 'product'
- Generic URL = 'link'
- Cannot determine = 'unknown'

Content: ${content}

Respond with ONLY a JSON object: {"type": "category"}`;

  try {
    const response = await generateText(prompt);
    // Try to parse JSON from response
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return { type: parsed.type || 'unknown' };
    }
    return { type: 'unknown' };
  } catch (error) {
    console.error('Classification failed:', error);
    return { type: 'unknown' };
  }
}

// Extract metadata
export async function extractMetadata(content: string, contentType: string): Promise<{
  title: string;
  description?: string;
  imageUrl?: string;
  faviconUrl?: string;
  author?: string;
  price?: string;
}> {
  if (!genAI) {
    return { title: 'Untitled' };
  }
  
  const prompt = `Extract metadata from this ${contentType} content. Return JSON with: title, description (optional), imageUrl (optional), faviconUrl (optional), author (optional), price (optional).

Content: ${content}

Respond with ONLY valid JSON: {"title": "...", "description": "...", ...}`;

  try {
    const response = await generateText(prompt);
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        title: parsed.title || 'Untitled',
        description: parsed.description,
        imageUrl: parsed.imageUrl,
        faviconUrl: parsed.faviconUrl,
        author: parsed.author,
        price: parsed.price,
      };
    }
    return { title: 'Untitled' };
  } catch (error) {
    console.error('Metadata extraction failed:', error);
    return { title: 'Untitled' };
  }
}

// Summarize content
export async function summarizeContent(content: string): Promise<{ summary: string }> {
  if (!genAI) {
    return { summary: '' };
  }
  
  const prompt = `Summarize the following content in 2-3 sentences:

${content}`;

  try {
    const summary = await generateText(prompt);
    return { summary: summary.trim() };
  } catch (error) {
    console.error('Summarization failed:', error);
    return { summary: '' };
  }
}

// Generate AI tags
import { sportsKeywords } from './sports-keywords';

export async function generateAiTags(text: string): Promise<{ ai_tags: string[] }> {
  // First check if this is sports content and return predefined tags if it matches
  const lowerText = text.toLowerCase();
  
  // Check for badminton content
  if (lowerText.includes('badminton') || 
      lowerText.includes('shuttle') || 
      lowerText.includes('racquet') ||
      lowerText.includes('smash')) {
    // Randomly select 5 keywords from different categories
    const keywords = [
      ...getRandomElements(sportsKeywords.badminton.general, 1),
      ...getRandomElements(sportsKeywords.badminton.techniques, 2),
      ...getRandomElements(sportsKeywords.badminton.training, 1),
      ...getRandomElements(sportsKeywords.badminton.equipment, 1)
    ];
    return { ai_tags: keywords };
  }
  
  // Check for football content
  if (lowerText.includes('football') || 
      lowerText.includes('soccer') || 
      lowerText.includes('goal') ||
      lowerText.includes('league')) {
    // Randomly select 5 keywords from different categories
    const keywords = [
      ...getRandomElements(sportsKeywords.football.general, 1),
      ...getRandomElements(sportsKeywords.football.techniques, 2),
      ...getRandomElements(sportsKeywords.football.training, 1),
      ...getRandomElements(sportsKeywords.football.competition, 1)
    ];
    return { ai_tags: keywords };
  }

  // If not sports content, use normal AI tag generation
  if (!genAI) {
    return { ai_tags: [] };
  }
  
  const prompt = `Generate 3-5 relevant tags for this content. Return as a JSON array of strings.

Content: ${text}

Respond with ONLY a JSON array: ["tag1", "tag2", ...]`;

  try {
    const response = await generateText(prompt);
    const arrayMatch = response.match(/\[[\s\S]*\]/);
    if (arrayMatch) {
      const parsed = JSON.parse(arrayMatch[0]);
      return { ai_tags: Array.isArray(parsed) ? parsed : [] };
    }
    return { ai_tags: [] };
  } catch (error) {
    console.error('Tag generation failed:', error);
    return { ai_tags: [] };
  }
}

// Helper function to get random elements from an array
function getRandomElements<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

