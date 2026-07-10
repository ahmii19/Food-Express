import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { HiOutlineBuildingStorefront, HiArrowLeft } from 'react-icons/hi2'

export default function AdminRestaurants() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md mx-auto px-4">
        <HiOutlineBuildingStorefront className="w-20 h-20 text-gray-300 dark:text-gray-600 mx-auto mb-6" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-3">Restaurants Management Removed</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8">
          Restaurants management has been removed from the platform. The app now only supports Customer and Admin roles.
        </p>
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition"
        >
          <HiArrowLeft className="w-5 h-5" />
          Back to Dashboard
        </Link>
      </div>
    </motion.div>
  )
}