import dotenv from 'dotenv';
dotenv.config();

function required(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue;
  if (value === undefined) {
    throw new Error(`Missing required env variable: ${key}`);
  }
  return value;
}

export const config = {
  port: parseInt(required('PORT', '5000')),
  mongodbUri: required('MONGODB_URI', 'mongodb://localhost:27017/mydatabase'),
  saltRounds: parseInt(required('SALT_ROUNDS', '10')),
  jwtSecret: required('JWT_SECRET', 'your_jwt_secret'),
  jwtExpiration: required('JWT_EXPIRATION', '1h'),
  openaiApiKey: required('OPENAI_API_KEY'),
  clientUrl: required('CLIENT_URL', 'http://localhost:5173'),
  redisHost: required('REDIS_HOST', '127.0.0.1'),
  redisPort: parseInt(required('REDIS_PORT', '6379')),
  redisPassword: process.env.REDIS_PASSWORD || '',
};
