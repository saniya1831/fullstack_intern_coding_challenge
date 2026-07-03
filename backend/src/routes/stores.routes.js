const express = require('express');
const prisma = require('../lib/prisma');
const { authenticate } = require('../middleware/auth');
const { checkRole } = require('../middleware/checkRole');
const { AppError } = require('../middleware/errorHandler');
const { parsePagination, paginatedResponse } = require('../utils/pagination');

const router = express.Router();

router.get('/', authenticate, checkRole('NORMAL_USER'), async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const { name, address } = req.query;

    const where = {};
    if (name) where.name = { contains: name, mode: 'insensitive' };
    if (address) where.address = { contains: address, mode: 'insensitive' };

    const [stores, total] = await Promise.all([
      prisma.store.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        include: {
          ratings: { select: { value: true } },
        },
      }),
      prisma.store.count({ where }),
    ]);

    let userRatings = {};
    if (req.user) {
      const ratings = await prisma.rating.findMany({
        where: {
          userId: req.user.userId,
          storeId: { in: stores.map((s) => s.id) },
        },
      });
      userRatings = Object.fromEntries(ratings.map((r) => [r.storeId, r.value]));
    }

    const data = stores.map((store) => {
      const avgRating =
        store.ratings.length > 0
          ? Math.round(
              (store.ratings.reduce((sum, r) => sum + r.value, 0) / store.ratings.length) * 10
            ) / 10
          : null;
      const { ratings, ...rest } = store;
      return {
        ...rest,
        avgRating,
        userRating: userRatings[store.id] ?? null,
      };
    });

    res.json(paginatedResponse(data, total, page, limit));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
