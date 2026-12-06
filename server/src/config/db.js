import mongoose from 'mongoose';

let memoryServer = null;

export const connectDatabase = async ({ useMemory = false } = {}) => {
  if (mongoose.connection.readyState === 1) return;

  let uri = process.env.MONGO_URI;
  if (useMemory || process.env.USE_MEMORY_DB === 'true' || !uri) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('Connected to in-memory MongoDB for local development/testing');
  }

  await mongoose.connect(uri);
};

export const disconnectDatabase = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};
