import { motion } from 'framer-motion'
import { formatDate } from '../utils/constants'

const DEFAULT_AVATAR = 'https://placehold.co/48x48/f97316/ffffff?text=U'

export default function ReviewCard({ review }) {
  const user = review?.user || {}

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3 }}
      className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700"
    >
      <div className="flex items-start gap-3">
        <img
          src={user?.avatar || DEFAULT_AVATAR}
          alt={user?.name || 'User'}
          className="w-10 h-10 rounded-full object-cover bg-gray-100 dark:bg-gray-700 shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
              {user?.name || 'Anonymous'}
            </h4>
            <span className="text-xs text-gray-400 dark:text-gray-500 shrink-0">
              {formatDate(review?.createdAt)}
            </span>
          </div>
          {review?.comment && (
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
              {review.comment}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  )
}
