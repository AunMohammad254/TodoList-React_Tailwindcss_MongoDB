/**
 * Database configuration and connection management
 * Handles MongoDB connection with retry logic and error handling
 */

import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

let client = null;
let db = null;

/**
 * MongoDB connection configuration
 */
const mongoOptions = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000
};

/**
 * Connect to MongoDB with retry logic
 * @param {number} retries - Number of retry attempts
 * @returns {Promise<void>}
 */
export const connectDB = async (retries = 5) => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI environment variable is not defined');
    }

    console.log('🔄 Connecting to MongoDB...');
    
    client = new MongoClient(process.env.MONGODB_URI, mongoOptions);
    await client.connect();
    
    // Test the connection
    await client.db('admin').command({ ping: 1 });
    
    db = client.db(process.env.DB_NAME || 'todolist_app');
    
    console.log('✅ MongoDB connected successfully');
    console.log(`📁 Database: ${db.databaseName}`);
    
    // Create indexes for better performance
    await createIndexes();
    
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    
    if (retries > 0) {
      console.log(`🔄 Retrying connection... (${retries} attempts left)`);
      await new Promise(resolve => setTimeout(resolve, 5000));
      return connectDB(retries - 1);
    }
    
    throw new Error(`Failed to connect to MongoDB after multiple attempts: ${error.message}`);
  }
};

/**
 * Create database indexes for optimal performance
 * @returns {Promise<void>}
 */
const createIndexes = async () => {
  try {
    // Users collection indexes
    await db.collection('users').createIndex({ username: 1 }, { unique: true });
    await db.collection('users').createIndex({ createdAt: 1 });
    
    // Todos collection indexes
    await db.collection('todos').createIndex({ userId: 1 });
    await db.collection('todos').createIndex({ userId: 1, createdAt: -1 });
    await db.collection('todos').createIndex({ userId: 1, completed: 1 });
    
    console.log('📊 Database indexes created successfully');
  } catch (error) {
    console.warn('⚠️ Warning: Could not create indexes:', error.message);
  }
};

/**
 * Get database instance
 * @returns {Db} MongoDB database instance
 */
export const getDB = () => {
  if (!db) {
    throw new Error('Database not connected. Call connectDB() first.');
  }
  return db;
};

/**
 * Get MongoDB client instance
 * @returns {MongoClient} MongoDB client instance
 */
export const getClient = () => {
  if (!client) {
    throw new Error('Database client not available. Call connectDB() first.');
  }
  return client;
};

/**
 * Close database connection
 * @returns {Promise<void>}
 */
export const closeDB = async () => {
  try {
    if (client) {
      await client.close();
      client = null;
      db = null;
      console.log('🔌 MongoDB connection closed');
    }
  } catch (error) {
    console.error('❌ Error closing MongoDB connection:', error.message);
  }
};

/**
 * Check database connection health
 * @returns {Promise<boolean>}
 */
export const checkDBHealth = async () => {
  try {
    if (!client || !db) {
      return false;
    }
    
    await client.db('admin').command({ ping: 1 });
    return true;
  } catch (error) {
    console.error('❌ Database health check failed:', error.message);
    return false;
  }
};

// Graceful shutdown handling
process.on('SIGINT', async () => {
  console.log('\n🛑 Received SIGINT. Gracefully shutting down...');
  await closeDB();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Received SIGTERM. Gracefully shutting down...');
  await closeDB();
  process.exit(0);
});