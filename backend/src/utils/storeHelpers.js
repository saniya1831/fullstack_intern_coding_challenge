function computeAvgRating(ratings) {
  if (!ratings || ratings.length === 0) return null;
  const avg = ratings.reduce((sum, r) => sum + r.value, 0) / ratings.length;
  return Math.round(avg * 10) / 10;
}

function mapStoreWithAvgRating(store) {
  const avgRating = computeAvgRating(store.ratings);
  const { ratings, ...rest } = store;
  return { ...rest, avgRating };
}

function sortByAvgRating(stores, order = 'asc') {
  return [...stores].sort((a, b) => {
    const av = a.avgRating ?? -1;
    const bv = b.avgRating ?? -1;
    return order === 'desc' ? bv - av : av - bv;
  });
}

module.exports = { computeAvgRating, mapStoreWithAvgRating, sortByAvgRating };
