import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiOutlineCurrencyDollar, HiOutlineCalendarDays,
  HiOutlineTruck, HiOutlineArrowRight,
} from 'react-icons/hi2'
import { getEarnings, getDeliveries } from '../../services/riderService'
import { formatPrice, formatDate } from '../../utils/constants'
import { StatsCardSkeleton, ListSkeleton } from '../../components/LoadingSkeleton'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function RiderEarnings() {
  const [earnings, setEarnings] = useState(null)
  const [deliveries, setDeliveries] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [earningsRes, deliveriesRes] = await Promise.all([
        getEarnings(),
        getDeliveries(),
      ])
      setEarnings(earningsRes.data)
      setDeliveries(deliveriesRes.data?.data || deliveriesRes.data || [])
    } catch (err) {
      toast.error('Failed to load earnings data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const weeklyData = earnings?.weeklyEarnings || []
  const maxWeekly = Math.max(...weeklyData.map((d) => d.amount), 1)

  const statCards = [
    {
      label: 'Total Earnings',
      value: formatPrice(earnings?.totalEarnings ?? 0),
      icon: HiOutlineCurrencyDollar,
      color: 'from-green-500 to-green-600',
    },
    {
      label: 'This Week',
      value: formatPrice(earnings?.thisWeek ?? 0),
      icon: HiOutlineCalendarDays,
      color: 'from-blue-500 to-blue-600',
    },
    {
      label: 'This Month',
      value: formatPrice(earnings?.thisMonth ?? 0),
      icon: HiOutlineCalendarDays,
      color: 'from-purple-500 to-purple-600',
    },
    {
      label: 'Total Deliveries',
      value: earnings?.totalDeliveries ?? deliveries.length ?? 0,
      icon: HiOutlineTruck,
      color: 'from-orange-500 to-orange-600',
    },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">Earnings</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Track your earnings and delivery history</p>
      </div>

      {loading ? (
        <StatsCardSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -2 }}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 transition-shadow hover:shadow-lg"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-lg`}>
                  <card.icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">{card.label}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">{card.value}</p>
            </motion.div>
          ))}
        </div>
      )}

      {loading ? (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
          <div className="h-48 skeleton" />
        </div>
      ) : weeklyData.length > 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Weekly Earnings</h2>
          <div className="flex items-end gap-2 h-48">
            {weeklyData.map((day, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                  {formatPrice(day.amount)}
                </span>
                <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden" style={{ height: '120px' }}>
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${(day.amount / maxWeekly) * 100}%` }}
                    transition={{ duration: 0.8, delay: idx * 0.05 }}
                    className="w-full bg-gradient-to-t from-green-400 to-green-500 rounded-lg"
                  />
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">{DAYS[day.day] || `Day ${day.day}`}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Weekly Earnings</h2>
          <p className="text-gray-400 dark:text-gray-500 text-center py-12">No earnings data available yet</p>
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Delivery History</h2>
        {loading ? (
          <ListSkeleton count={5} />
        ) : deliveries.length === 0 ? (
          <EmptyState
            icon={HiOutlineTruck}
            title="No deliveries yet"
            description="Your completed deliveries will appear here"
          />
        ) : (
          <div className="space-y-3">
            {deliveries.map((delivery, idx) => (
              <motion.div
                key={delivery._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-bold text-gray-900 dark:text-gray-100">#{delivery._id?.slice(-6)}</span>
                    <StatusBadge status={delivery.status} />
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {delivery.restaurant?.name || 'N/A'}
                    <HiOutlineArrowRight className="w-3 h-3 inline mx-1" />
                    {delivery.user?.name || 'N/A'}
                  </p>
                  {delivery.deliveryFee !== undefined && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      Delivery fee: {formatPrice(delivery.deliveryFee)}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                    {formatPrice(delivery.deliveryFee || 0)}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(delivery.createdAt)}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}
