const calcDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const toRad = (value) => {
  return (value * Math.PI) / 180;
};

const sortByDistance = (restaurants, userCoords) => {
  if (!restaurants || !restaurants.length) {
    return [];
  }

  if (!userCoords || !userCoords.lat || !userCoords.lng) {
    return restaurants;
  }

  const withDistance = restaurants.map((restaurant) => {
    if (restaurant.location && restaurant.location.coordinates) {
      const [lng, lat] = restaurant.location.coordinates;
      const distance = calcDistance(userCoords.lat, userCoords.lng, lat, lng);
      return { ...restaurant.toObject ? restaurant.toObject() : restaurant, distance: Math.round(distance * 100) / 100 };
    }
    return { ...restaurant.toObject ? restaurant.toObject() : restaurant, distance: null };
  });

  return withDistance.sort((a, b) => {
    if (a.distance === null) return 1;
    if (b.distance === null) return -1;
    return a.distance - b.distance;
  });
};

module.exports = { calcDistance, sortByDistance };
