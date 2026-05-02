import { createClient } from 'redis';

const redisClient = createClient({
    url: process.env.REDIS_URL || 'redis://127.0.0.1:6379'
});

// This prevents the "AggregateError" from bubbling up and crashing the app
redisClient.on('error', (err) => {
    // Silently log or ignore after the first fail
});

const connectRedis = async () => {
    try {
        await redisClient.connect();
        console.log('✅ Connected to Redis');
    } catch (err) {
        console.error('⚠️ Redis Server not detected. Auth blacklisting is DISABLED.');
        // We don't throw the error, so server.js can keep running
    }
};

connectRedis();

export default redisClient;