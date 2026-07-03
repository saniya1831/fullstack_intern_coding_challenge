const express = require('express');
const prisma = require('../lib/prisma');
const { authenticate } = require('../middleware/auth');
const { checkRole } = require('../middleware/checkRole');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

router.use(authenticate, checkRole('STORE_OWNER'));

router.get('/dashboard', async (req, res, next) => {
  try {
    const stores = await prisma.store.findMany({
      where: { ownerId: req.user.userId },
      include: {
        ratings: {
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        },
      },
    });

    if (stores.length === 0) {
      return res.json({
        stores: [],
        averageRating: null,
        raters: [],
      });
    }

    const allRatings = stores.flatMap((s) => s.ratings);
    const averageRating =
      allRatings.length > 0
        ? Math.round(
            (allRatings.reduce((sum, r) => sum + r.value, 0) / allRatings.length) * 10
          ) / 10
        : null;

    const raters = allRatings.map((r) => ({
      name: r.user.name,
      email: r.user.email,
      rating: r.value,
      storeName: stores.find((s) => s.id === r.storeId)?.name,
    }));

    res.json({
      stores: stores.map((s) => ({ id: s.id, name: s.name })),
      averageRating,
      raters,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
