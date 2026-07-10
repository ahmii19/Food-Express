import { motion } from 'framer-motion'

const DEFAULT_IMAGE = 'https://placehold.co/120x120/f97316/ffffff?text=Cat'

export default function CategoryCard({ category, active = false, onClick }) {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => onClick?.(category)}
      className={`flex flex-col items-center gap-2 min-w-[100px] p-3 rounded-2xl transition-all duration-200 ${
        active
          ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30'
          : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-orange-50 dark:hover:bg-gray-700 border border-gray-100 dark:border-gray-700'
      }`}
    >
      <div className={`w-16 h-16 rounded-full overflow-hidden flex items-center justify-center ${
        active ? 'bg-white/20' : 'bg-gray-100 dark:bg-gray-700'
      }`}>
        <img
          src={category?.image || DEFAULT_IMAGE}
          alt={category?.name}
          className="w-12 h-12 object-cover rounded-full"
        />
      </div>
      <span className="text-xs font-medium whitespace-nowrap">{category?.name}</span>
    </motion.button>
  )
}
