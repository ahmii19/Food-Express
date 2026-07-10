import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { HiHeart, HiOutlineHeart } from 'react-icons/hi2';
import * as userService from '../services/userService';
import FoodCard from '../components/FoodCard';
import LoadingSkeleton from '../components/LoadingSkeleton';

export default function Favorites() {
  const [favoriteFoods, setFavoriteFoods] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      const res = await userService.getFavorites();
      const body = res.data;
      const items = Array.isArray(body.data?.foods) ? body.data.foods : (Array.isArray(body.foods) ? body.foods : []);
      setFavoriteFoods(items);
    } catch (err) {
      console.error('Failed to fetch favorites', err);
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (id) => {
    try {
      await userService.removeFavoriteFood(id);
      setFavoriteFoods((prev) => (Array.isArray(prev) ? prev.filter((f) => f._id !== id) : []));
    } catch (err) {
      console.error('Failed to remove favorite', err);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <LoadingSkeleton className="h-10 w-1/4 mb-6" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <LoadingSkeleton key={i} className="h-56 rounded-xl" />)}
        </div>
      </div>
    );
  }

  const empty = !favoriteFoods || favoriteFoods.length === 0;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-6">My Favorites</h1>

        {empty ? (
          <div className="text-center py-16">
            <HiOutlineHeart className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
              No favorite foods yet
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Start adding your favorite foods to see them here
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition"
            >
              <HiHeart className="w-5 h-5" />
              Browse Foods
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {favoriteFoods.map((item) => (
              <div key={item._id} className="relative">
                <FoodCard food={item} />
                <button
                  onClick={() => { removeFavorite(item._id); toast.success('Removed from favorites'); }}
                  className="absolute top-2 right-2 p-1.5 bg-white dark:bg-gray-800 rounded-full shadow hover:bg-red-50 dark:hover:bg-red-900/30 transition z-10"
                >
                  <HiHeart className="w-4 h-4 text-red-500" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}