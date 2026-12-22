const path = require('path');
const { createClient } = require('redis');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const redisHost = process.env.REDIS_HOST;
const redisPort = Number(process.env.REDIS_PORT) || 6379;
const redisPassword = process.env.REDIS_PASS;
const redisUsername = process.env.REDIS_USERNAME || 'default';

const redisclient = createClient({
  username: redisUsername,
  password: redisPassword,
  socket: {
    host: redisHost,
    port: redisPort,
    reconnectStrategy: (retries) => {
      if (retries > 5) return false;
      return Math.min(retries * 200, 2000);
    },
  },
});

redisclient.on('error', (err) => {
  console.error('Redis client error:', err.message);
});

let connectPromise = null;

async function connectRedis() {
  if (!redisHost || !redisPassword) {
    throw new Error('REDIS_HOST and REDIS_PASS environment variables must be set');
  }

  if (redisclient.isOpen) {
    return redisclient;
  }

  if (!connectPromise) {
    connectPromise = redisclient
      .connect()
      .then(() => redisclient)
      .catch((err) => {
        connectPromise = null;
        throw err;
      });
  }

  return connectPromise;
}

redisclient.connectRedis = connectRedis;

module.exports = redisclient;
