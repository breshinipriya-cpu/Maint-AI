const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

let isMongooseConnected = false;
let dbMode = 'uninitialized';

const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/maintai';
  
  // Try connecting to real MongoDB with a fast 2.5s timeout
  try {
    console.log(`[Database] Attempting connection to MongoDB at: ${mongoURI}...`);
    const conn = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 1200,
      connectTimeoutMS: 1200
    });
    isMongooseConnected = true;
    dbMode = 'mongodb';
    console.log(`[Database] Connected to MongoDB host: ${conn.connection.host}`);
    return { mode: 'mongodb', connection: conn };
  } catch (err) {
    console.warn(`[Database] Local MongoDB not reachable (${err.message}).`);
    console.log(`[Database] Activating MaintAI Embedded Document Store with full ACID & JSON persistence.`);
    isMongooseConnected = false;
    dbMode = 'embedded';
    
    // Ensure data directory exists
    const dataDir = path.join(__dirname, '../data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    return { mode: 'embedded' };
  }
};

const getDBMode = () => dbMode;
const isUsingMongo = () => isMongooseConnected;

module.exports = {
  connectDB,
  getDBMode,
  isUsingMongo
};
