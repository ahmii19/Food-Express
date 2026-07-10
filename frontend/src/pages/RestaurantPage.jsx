import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { HiMapPin, HiClock, HiCurrencyDollar, HiTruck, HiPhone, HiEnvelope, HiArrowLeft, HiChevronDown, HiChevronUp } from 'react-icons/hi2';
import * as restaurantService from '../services/restaurantService';
import FoodCard from '../components/FoodCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { formatPrice } from '../utils/constants';

export default function RestaurantPage() {
  const { id } = useParams();

  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedCategory, setExpandedCategory] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const { data } = await restaurantService.getRestaurant(id);
        const restData = data.restaurant || data;
        setRestaurant(restData);
        if (restData.menu?.length > 0) setExpandedCategory(restData.menu[0].category);
      } catch (err) {
        toast.error('Failed to load restaurant details');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <LoadingSkeleton className="h-64 rounded-2xl mb-8" />
        <LoadingSkeleton className="h-8 w-1/2 mb-4" />
        <LoadingSkeleton className="h-4 w-1/3 mb-6" />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <LoadingSkeleton key={i} className="h-56 rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Restaurant not found</h2>
          <Link to="/" className="text-orange-500 mt-2 inline-block">Go back home</Link>
        </div>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="relative h-64 sm:h-80 overflow-hidden">
        <img src={restaurant.banner || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4'} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <Link to="/" className="absolute top-4 left-4 bg-white/90 dark:bg-gray-800/90 p-2 rounded-full hover:bg-white transition">
          <HiArrowLeft className="w-5 h-5 text-gray-700 dark:text-gray-200" />
        </Link>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative -mt-16 mb-8 flex items-end gap-4">
          <img
            src={restaurant.logo || 'https://via.placeholder.com/120'}
            alt={restaurant.name}
            className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl border-4 border-white dark:border-gray-800 shadow-lg object-cover"
          />
          <div className="pb-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{restaurant.name}</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{restaurant.description}</p>
          </div>
        </div>

        {Array.isArray(restaurant.cuisines) && restaurant.cuisines.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {restaurant.cuisines.map((c, i) => (
            <span key={i} className="px-3 py-1.5 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full text-xs font-semibold">
              {c}
            </span>
          ))}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm text-center">
            <HiTruck className="w-6 h-6 text-orange-500 mx-auto mb-1" />
            <p className="font-bold text-gray-900 dark:text-white">{formatPrice(restaurant.deliveryFee)}</p>
            <p className="text-xs text-gray-500">Delivery Fee</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm text-center">
            <HiCurrencyDollar className="w-6 h-6 text-green-500 mx-auto mb-1" />
            <p className="font-bold text-gray-900 dark:text-white">{formatPrice(restaurant.minOrder)}</p>
            <p className="text-xs text-gray-500">Min Order</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm text-center">
            <HiClock className="w-6 h-6 text-blue-500 mx-auto mb-1" />
            <p className="font-bold text-gray-900 dark:text-white">{restaurant.estimatedTime || '30'}</p>
            <p className="text-xs text-gray-500">Minutes</p>
          </div>
        </div>

        {restaurant.openingHours && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm mb-8">
            <div className="flex items-center gap-2 mb-2">
              <HiClock className="w-5 h-5 text-gray-500" />
              <h3 className="font-semibold text-gray-900 dark:text-white">Opening Hours</h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm">{restaurant.openingHours}</p>
          </div>
        )}

        {/* Menu */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Menu</h2>
          {(restaurant.menu || []).map((section, idx) => (
            <div key={idx} className="mb-6">
              <button
                onClick={() => setExpandedCategory(expandedCategory === section.category ? null : section.category)}
                className="w-full flex items-center justify-between bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm mb-4"
              >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{section.category}</h3>
                {expandedCategory === section.category ? <HiChevronUp className="w-5 h-5" /> : <HiChevronDown className="w-5 h-5" />}
              </button>
              {expandedCategory === section.category && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 pl-2">
                  {section.items?.map((food) => (
                    <FoodCard key={food._id} food={food} />
                  ))}
                </motion.div>
              )}
            </div>
          ))}
        </div>

        {/* Contact */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm mb-12">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Contact & Info</h2>
          <div className="space-y-3">
            {restaurant.address && (
              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                <HiMapPin className="w-5 h-5 text-orange-500" />
                <span>{restaurant.address}</span>
              </div>
            )}
            {restaurant.phone && (
              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                <HiPhone className="w-5 h-5 text-orange-500" />
                <span>{restaurant.phone}</span>
              </div>
            )}
            {restaurant.email && (
              <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                <HiEnvelope className="w-5 h-5 text-orange-500" />
                <span>{restaurant.email}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}