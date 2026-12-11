import mongoose from 'mongoose';
import { env } from './env.js';

// Cache connection across serverless invocations
const cached = globalThis.__kbMongoCache || {
  conn: null,
  promise: null,
};
globalThis.__kbMongoCache = cached;

export async function connectDB(uri = env.mongodbUri) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    mongoose.set('strictQuery', true);
    const hasExplicitDb = /mongodb(?:\+srv)?:\/\/[^/]+\/[^/?]+/.test(uri);
    cached.promise = mongoose
      .connect(uri, {
        ...(hasExplicitDb ? {} : { dbName: 'kachara_bazar' }),
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 8000,
      })
      .then((m) => {
        cached.conn = m.connection;
        return cached.conn;
      })
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  return cached.promise;
}

export async function disconnectDB() {
  cached.conn = null;
  cached.promise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
