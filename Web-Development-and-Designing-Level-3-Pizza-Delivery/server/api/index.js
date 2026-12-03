/**
 * Vercel serverless entry point for the Crust & Craft API.
 *
 * Vercel turns every file under /api into a serverless function. This handler
 * wraps the existing Express app (src/app.js) without changing how the app
 * runs locally (src/server.js is still the local entry point).
 *
 * The mongoose connection is cached on the module scope so warm invocations
 * reuse it instead of opening a new connection per request. Unlike
 * src/config/database.js (used by the long-running local server), a failed
 * connection here returns a 500 instead of calling process.exit(), which
 * would kill the function instance.
 */
require('dotenv').config();

const dns = require('dns');
const mongoose = require('mongoose');
const validateEnv = require('../src/config/validateEnv');
const app = require('../src/app');

// Same Atlas-friendly DNS setup as src/config/database.js
try {
  dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
} catch (e) {
  // Keep system default if unable to set custom DNS servers
}

validateEnv();

let connectionPromise = null;

const ensureConnection = () => {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve();
  }
  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 8000,
        socketTimeoutMS: 45000,
        bufferCommands: false,
      })
      .catch((err) => {
        // Allow the next invocation to retry instead of caching a failure
        connectionPromise = null;
        throw err;
      });
  }
  return connectionPromise;
};

module.exports = async (req, res) => {
  try {
    await ensureConnection();
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: 'Database connection failed. Please try again.' });
    return;
  }
  return app(req, res);
};
