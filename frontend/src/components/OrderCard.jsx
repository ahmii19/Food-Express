import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { HiOutlineChevronRight } from 'react-icons/hi2'
import StatusBadge from './StatusBadge'
import { formatPrice, formatDate } from '../utils/constants'

export default function OrderCard({ order }) {
  const orderItems = Array.isArray(order?.items) ? order.items : []
  const itemCount = orderItems.reduce((sum, i) => sum + (i.quantity || 0), 0) || 0
  const firstItem = order?.items?.[0]
  const moreItems = itemCount - 1

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Link
        to={`/orders/${order?._id}`}
        className="group block bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 dark:border-gray-700 overflow-hidden"
      >
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Order #{order?.orderId || order?._id?.toString().slice(-6).toUpperCase()}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{formatDate(order?.createdAt)}</p>
            </div>
            <StatusBadge status={order?.status} />
          </div>

          {order?.restaurant?.name && (
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{order.restaurant.name}</p>
          )}

          <div className="flex items-center gap-2">
            {firstItem && (
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900 dark:text-gray-100 truncate">
                  {firstItem?.food?.name || firstItem?.name}
                  {moreItems > 0 && (
                    <span className="text-gray-400 dark:text-gray-500 font-medium"> +{moreItems} more</span>
                  )}
                </p>
              </div>
            )}
            <div className="text-right shrink-0">
              <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{formatPrice(order?.totalAmount || 0)}</p>
            </div>
            <HiOutlineChevronRight className="w-4 h-4 text-gray-400 group-hover:text-orange-500 transition-colors" />
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
