const express = require('express');
const prisma = require('../lib/prisma');
const { authenticate } = require('../middleware/auth');
const { checkRole } = require('../middleware/checkRole');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

router.post('/', authenticate, checkRole('NORMAL_USER'), async (req, res, next) => {
  try {
    const { storeId, value } = req.body;

    if (!storeId) {
      throw new AppError('Store ID is required', 400, 'storeId');
    }

    const ratingValue = parseInt(value, 10);
    if (isNaN(ratingValue) || ratingValue < 1 || ratingValue > 5) {
      throw new AppError('Rating must be between 1 and 5', 400, 'value');
    }

    const store = await prisma.store.findUnique({ where: { id: storeId } });
    if (!store) {
      throw new AppError('Store not found', 404);
    }

    const rating = await prisma.rating.upsert({
      where: {
        userId_storeId: { userId: req.user.userId, storeId },
      },
      update: { value: ratingValue },
      create: {
        userId: req.user.userId,
        storeId,
        value: ratingValue,
      },
    });

    res.json({ rating });
  } catch (err) {
    next(err);
  }
});

router.put('/:storeId', authenticate, checkRole('NORMAL_USER'), async (req, res, next) => {
  try {
    const { storeId } = req.params;
    const { value } = req.body;

    const ratingValue = parseInt(value, 10);
    if (isNaN(ratingValue) || ratingValue < 1 || ratingValue > 5) {
      throw new AppError('Rating must be between 1 and 5', 400, 'value');
    }

    const store = await prisma.store.findUnique({ where: { id: storeId } });
    if (!store) {
      throw new AppError('Store not found', 404);
    }

    const rating = await prisma.rating.upsert({
      where: {
        userId_storeId: { userId: req.user.userId, storeId },
      },
      update: { value: ratingValue },
      create: {
        userId: req.user.userId,
        storeId,
        value: ratingValue,
      },
    });

    res.json({ rating });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
