function validateEnv() {
  const required = ['DATABASE_URL', 'JWT_SECRET'];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error(`Missing required environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }

  if (
    process.env.NODE_ENV === 'production' &&
    process.env.JWT_SECRET.includes('change-in-production')
  ) {
    console.error('FATAL: JWT_SECRET appears to be the default placeholder. Set a strong secret before running in production.');
    process.exit(1);
  }
}

module.exports = { validateEnv };
