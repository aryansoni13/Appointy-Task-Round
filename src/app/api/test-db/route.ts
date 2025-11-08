import { NextResponse } from 'next/server';
import mongoose from 'mongoose';

export async function GET() {
  try {
    console.log('Attempting to connect to MongoDB...');
    
    // Get the connection string from environment variables
    const MONGODB_URI = process.env.MONGODB_URI;
    
    if (!MONGODB_URI) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }

    // Create a new connection to avoid caching issues
    const conn = await mongoose.createConnection(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000, // 5 seconds timeout
    }).asPromise();

    // Check if connected
    if (conn.readyState === 1) { // 1 = connected
      // Get database stats (simple operation to test the connection)
      const stats = await conn.db.stats();
      
      return NextResponse.json({
        success: true,
        message: 'Database connection successful',
        dbStats: {
          db: stats.db,
          collections: stats.collections,
          objects: stats.objects,
          avgObjSize: stats.avgObjSize,
          dataSize: stats.dataSize,
          storageSize: stats.storageSize,
        },
        connection: {
          host: conn.host,
          name: conn.name,
          readyState: conn.readyState,
        }
      });
    } else {
      throw new Error('Failed to establish database connection');
    }
  } catch (error) {
    console.error('Database connection error:', error);
    
    // More detailed error information
    const errorInfo = {
      name: error instanceof Error ? error.name : 'UnknownError',
      message: error instanceof Error ? error.message : String(error),
      ...(error instanceof Error && error.stack ? { stack: error.stack } : {})
    };
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Database connection failed',
        details: errorInfo,
        hints: [
          'Check if your MongoDB server is running',
          'Verify the MONGODB_URI in your .env file',
          'Ensure your IP is whitelisted in MongoDB Atlas (if using Atlas)',
          'Check if your database user has the correct permissions'
        ]
      },
      { status: 500 }
    );
  } finally {
    // Close the connection if it was opened
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
  }
}
