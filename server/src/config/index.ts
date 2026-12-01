export const config = {
  PORT: process.env.PORT ? parseInt(process.env.PORT, 10) : 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET || 'civicpulse_ai_production_jwt_secret_super_secure_key_2026',
  JWT_EXPIRES_IN: '1d',
  REFRESH_TOKEN_EXPIRES_DAYS: 7,
  DATABASE_URL: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/civicpulse_db?schema=public',
  AI_SERVICE_URL: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  CORS_ORIGINS: process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : ['*'],
  DUPLICATE_DISTANCE_METERS: 75,
  DUPLICATE_SIMILARITY_THRESHOLD: 0.65,
};
