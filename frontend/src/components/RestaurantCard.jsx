import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { HiOutlineClock, HiOutlineTruck, HiOutlineShoppingBag } from 'react-icons/hi2'
import { formatPrice } from '../utils/constants'

const DEFAULT_BANNER = 'https://placehold.co/800x400/374151/ffffff?text=Restaurant'
const DEFAULT_LOGO = 'https://placehold.co/80x80/f97316/ffffff?text=R'

export default function RestaurantCard({ restaurant, horizontal = false }) {
  const [bannerLoaded, setBannerLoaded] = useState(false)
  const [logoLoaded, setLogoLoaded] = useState(false)

  if (horizontal) {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
      >
        <Link
          to={`/restaurant/${restaurant?._id}`}
          className="group flex gap-4 bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100 dark:border-gray-700"
        >
          <div className="relative w-48 shrink-0 overflow-hidden bg-gray-100 dark:bg-gray-700">
            {!bannerLoaded && <div className="absolute inset-0 skeleton" />}
            <img
              src={restaurant?.banner || DEFAULT_BANNER}
              alt={restaurant?.name}
              onLoad={() => setBannerLoaded(true)}
              className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${bannerLoaded ? 'opacity-100' : 'opacity-0'}`}
            />
          </div>
          <div className="flex-1 py-4 pr-4 flex flex-col justify-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700 shrink-0">
                <img
                  src={restaurant?.logo || DEFAULT_LOGO}
                  alt=""
                  onLoad={() => setLogoLoaded(true)}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 group-hover:text-orange-500 transition-colors">
                  {restaurant?.name}
                </h3>
                
              </div>
            </div>
            {Array.isArray(restaurant?.cuisine) && restaurant.cuisine.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {restaurant.cuisine.slice(0, 3).map((c) => (
                  <span key={c} className="px-2.5 py-0.5 bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 text-xs font-medium rounded-full">
                    {c}
                  </span>
                ))}
              </div>
            )}
            <div className="flex items-center gap-4 mt-3 text-xs text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1"><HiOutlineTruck className="w-3.5 h-3.5" /> {formatPrice(restaurant?.deliveryFee || 0)} delivery</span>
              <span className="flex items-center gap-1"><HiOutlineClock className="w-3.5 h-3.5" /> {restaurant?.estimatedTime || 'N/A'} min</span>
              <span className="flex items-center gap-1"><HiOutlineShoppingBag className="w-3.5 h-3.5" /> Min {formatPrice(restaurant?.minOrder || 0)}</span>
            </div>
          </div>
        </Link>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      whileHover={{ y: -4 }}
    >
      <Link
        to={`/restaurant/${restaurant?._id}`}
        className="group block bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 dark:border-gray-700"
      >
        <div className="relative aspect-[2/1] overflow-hidden bg-gray-100 dark:bg-gray-700">
          {!bannerLoaded && <div className="absolute inset-0 skeleton" />}
          <img
            src={restaurant?.banner || DEFAULT_BANNER}
            alt={restaurant?.name}
            onLoad={() => setBannerLoaded(true)}
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${bannerLoaded ? 'opacity-100' : 'opacity-0'}`}
          />

          <div className="absolute -bottom-6 left-4 w-14 h-14 rounded-2xl overflow-hidden border-4 border-white dark:border-gray-800 shadow-md bg-white dark:bg-gray-800">
            <img
              src={restaurant?.logo || DEFAULT_LOGO}
              alt=""
              onLoad={() => setLogoLoaded(true)}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="p-4 pt-8">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 group-hover:text-orange-500 transition-colors">
              {restaurant?.name}
            </h3>
            </div>

          {Array.isArray(restaurant?.cuisine) && restaurant.cuisine.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {restaurant.cuisine.slice(0, 4).map((c) => (
                <span key={c} className="px-2.5 py-0.5 bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 text-xs font-medium rounded-full">
                  {c}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1"><HiOutlineTruck className="w-3.5 h-3.5" /> {formatPrice(restaurant?.deliveryFee || 0)}</span>
            <span className="flex items-center gap-1"><HiOutlineClock className="w-3.5 h-3.5" /> {restaurant?.estimatedTime || 'N/A'} min</span>
            <span className="flex items-center gap-1"><HiOutlineShoppingBag className="w-3.5 h-3.5" /> Min {formatPrice(restaurant?.minOrder || 0)}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
