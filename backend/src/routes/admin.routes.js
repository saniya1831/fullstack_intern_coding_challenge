const express = require('express');
const prisma = require('../lib/prisma');
const { authenticate } = require('../middleware/auth');
const { checkRole } = require('../middleware/checkRole');
const { AppError } = require('../middleware/errorHandler');
const {
  validateName,
  validateEmail,
  validateAddress,
  validatePassword,
  collectErrors,
} = require('../utils/validation');
const { parsePagination, parseSort, paginatedResponse } = require('../utils/pagination');
const { mapStoreWithAvgRating, sortByAvgRating } = require('../utils/storeHelpers');
const bcrypt = require('bcrypt');

const router = express.Router();

router.use(authenticate, checkRole('ADMIN'));

router.get('/stats', async (_req, res, next) => {
  try {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      prisma.user.count(),
      prisma.store.count(),
      prisma.rating.count(),
    ]);
    res.json({ totalUsers, totalStores, totalRatings });
  } catch (err) {
    next(err);
  }
});

router.post('/stores', async (req, res, next) => {
  try {
    const { name, email, address, ownerId } = req.body;

    const errors = collectErrors({
      name: () => validateName(name),
      email: () => validateEmail(email),
      address: () => validateAddress(address),
    });
    if (errors) {
      const err = new Error('Validation failed');
      err.name = 'ValidationError';
      err.errors = errors;
      throw err;
    }

    if (!ownerId) {
      throw new AppError('Store owner is required', 400, 'ownerId');
    }

    const owner = await prisma.user.findUnique({ where: { id: ownerId } });
    if (!owner || owner.role !== 'STORE_OWNER') {
      throw new AppError('Invalid store owner', 400, 'ownerId');
    }

    const existingStore = await prisma.store.findUnique({ where: { email } });
    if (existingStore) {
      throw new AppError('Store email already exists', 409, 'email');
    }

    const store = await prisma.store.create({
      data: { name, email, address, ownerId },
    });

    res.status(201).json({ store });
  } catch (err) {
    next(err);
  }
});

router.post('/users', async (req, res, next) => {
  try {
    const { name, email, password, address, role } = req.body;

    const errors = collectErrors({
      name: () => validateName(name),
      email: () => validateEmail(email),
      password: () => validatePassword(password),
      address: () => validateAddress(address),
    });
    if (errors) {
      const err = new Error('Validation failed');
      err.name = 'ValidationError';
      err.errors = errors;
      throw err;
    }

    if (!role || !['ADMIN', 'NORMAL_USER', 'STORE_OWNER'].includes(role)) {
      throw new AppError('Valid role is required', 400, 'role');
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new AppError('Email already registered', 409, 'email');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, passwordHash, address, role },
      select: { id: true, name: true, email: true, address: true, role: true, createdAt: true },
    });

    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
});

router.get('/stores', async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const { name, email, address } = req.query;

    const where = {};
    if (name) where.name = { contains: name, mode: 'insensitive' };
    if (email) where.email = { contains: email, mode: 'insensitive' };
    if (address) where.address = { contains: address, mode: 'insensitive' };

    const sortField = req.query.sortBy || 'name';
    const allowedSort = ['name', 'email', 'address', 'createdAt', 'avgRating'];
    const order = req.query.order === 'desc' ? 'desc' : 'asc';

    if (sortField === 'avgRating') {
      const allStores = await prisma.store.findMany({
        where,
        include: { ratings: { select: { value: true } } },
      });
      const mapped = allStores.map(mapStoreWithAvgRating);
      const sorted = sortByAvgRating(mapped, order);
      const data = sorted.slice(skip, skip + limit);
      return res.json(paginatedResponse(data, sorted.length, page, limit));
    }

    const orderBy = parseSort(
      { sortBy: allowedSort.includes(sortField) ? sortField : 'name', order },
      allowedSort.filter((f) => f !== 'avgRating'),
      'name'
    );

    const [stores, total] = await Promise.all([
      prisma.store.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          ratings: { select: { value: true } },
        },
      }),
      prisma.store.count({ where }),
    ]);

    const data = stores.map(mapStoreWithAvgRating);

    res.json(paginatedResponse(data, total, page, limit));
  } catch (err) {
    next(err);
  }
});

router.get('/users', async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const { name, email, address, role } = req.query;

    const where = {};
    if (name) where.name = { contains: name, mode: 'insensitive' };
    if (email) where.email = { contains: email, mode: 'insensitive' };
    if (address) where.address = { contains: address, mode: 'insensitive' };
    if (role && ['ADMIN', 'NORMAL_USER', 'STORE_OWNER'].includes(role)) {
      where.role = role;
    }

    const allowedSort = ['name', 'email', 'address', 'role', 'createdAt'];
    const orderBy = parseSort(req.query, allowedSort, 'name');

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        select: {
          id: true,
          name: true,
          email: true,
          address: true,
          role: true,
          createdAt: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    res.json(paginatedResponse(users, total, page, limit));
  } catch (err) {
    next(err);
  }
});

router.get('/users/:id', async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
        ownedStores: {
          include: { ratings: { select: { value: true } } },
        },
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    let avgRating = null;
    if (user.role === 'STORE_OWNER' && user.ownedStores.length > 0) {
      const allRatings = user.ownedStores.flatMap((s) => s.ratings);
      if (allRatings.length > 0) {
        avgRating =
          Math.round(
            (allRatings.reduce((sum, r) => sum + r.value, 0) / allRatings.length) * 10
          ) / 10;
      }
    }

    const { ownedStores, ...userData } = user;
    res.json({ user: { ...userData, avgRating } });
  } catch (err) {
    next(err);
  }
});

router.get('/store-owners', async (_req, res, next) => {
  try {
    const owners = await prisma.user.findMany({
      where: { role: 'STORE_OWNER' },
      select: { id: true, name: true, email: true },
      orderBy: { name: 'asc' },
    });
    res.json({ owners });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
