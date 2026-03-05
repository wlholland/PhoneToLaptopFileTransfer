import Redis from 'ioredis'

declare global {
  // eslint-disable-next-line no-var
  var _redis: Redis | undefined
}

/** Returns the shared Redis client, lazily initialized on first call */
export function getRedis(): Redis {
  if (!globalThis._redis) {
    const url = process.env.REDIS_URL
    if (!url) throw new Error('REDIS_URL is not set')
    globalThis._redis = new Redis(url)
  }
  return globalThis._redis
}

/** Creates a fresh Redis client for Pub/Sub (subscriber mode locks the connection) */
export function createSubscriber(): Redis {
  const url = process.env.REDIS_URL
  if (!url) throw new Error('REDIS_URL is not set')
  return new Redis(url)
}
