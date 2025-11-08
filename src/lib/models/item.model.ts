import mongoose, { Schema, Document, models, Model } from 'mongoose';

export type ContentType = 'article' | 'note' | 'image' | 'video' | 'product' | 'link' | 'unknown';

export interface IItem extends Document {
  _id: mongoose.Types.ObjectId;
  sourceType: 'url' | 'text' | 'image';
  sourceUrl?: string;
  text?: string;
  rawText?: string;
  imageBase64?: string;
  metadata?: Record<string, any>;

  // Processed fields
  contentType: ContentType;
  title: string;
  description?: string;
  
  // AI fields
  aiSummary?: string;
  aiTags: string[];
  embedding: number[];

  // For specific content types
  imageUrl?: string;
  faviconUrl?: string;
  author?: string;
  price?: string;

  createdAt: Date;
  updatedAt: Date;
}

const ItemSchema = new Schema<IItem>({
  sourceType: { type: String, enum: ['url', 'text', 'image'], required: true },
  sourceUrl: { type: String },
  text: { type: String },
  rawText: { type: String },
  imageBase64: { type: String },
  metadata: { type: Schema.Types.Mixed },

  contentType: { type: String, enum: ['article', 'note', 'image', 'video', 'product', 'link', 'unknown'], required: true },
  title: { type: String, required: true },
  description: { type: String },
  
  aiSummary: { type: String },
  aiTags: { type: [String], default: [] },
  embedding: { type: [Number], required: true },

  imageUrl: { type: String },
  faviconUrl: { type: String },
  author: { type: String },
  price: { type: String },
}, { timestamps: true });

const Item: Model<IItem> = models.Item || mongoose.model<IItem>('Item', ItemSchema);

export default Item;
