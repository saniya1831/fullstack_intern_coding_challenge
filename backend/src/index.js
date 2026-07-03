require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { validateEnv } = require('./config/env');
const { errorHandler } = require('./middleware/errorHandler');
const prisma = require('./lib/prisma');

const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const storesRoutes = require('./routes/stores.routes');
const ratingsRoutes = require('./routes/ratings.routes');
const storeOwnerRoutes = require('./routes/storeOwner.routes');

validateEnv();

const app = express();
const PORT = process.env.PORT || 5000;
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';

app.use(cors({ origin: corsOrigin }));
app.use(express.json());

app.get('/api/v1/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/stores', storesRoutes);
app.use('/api/v1/ratings', ratingsRoutes);
app.use('/api/v1/store-owner', storeOwnerRoutes);

app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

async function shutdown() {
  console.log('Shutting down gracefully...');
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

module.exports = app;
