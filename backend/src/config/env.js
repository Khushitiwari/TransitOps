import 'dotenv/config';

const parseCorsOrigins = (value) =>
  (value || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const env = {
  port: parseInt(process.env.PORT, 10) || 3000,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET || 'dev-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN),
  nodeEnv: process.env.NODE_ENV || 'development',
};

export default env;
