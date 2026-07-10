import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useSelector } from 'react-redux'
import { io } from 'socket.io-client'
import {
  HiOutlineTruck, HiOutlineCurrencyDollar,
  HiOutlineShoppingBag, HiOutlineCheckCircle, HiOutlineXCircle,
  HiOutlineMapPin, HiOutlineBuildingStorefront,
} from 'react-icons/hi2'
import { getRiderStats } from '../../services/dashboardService'
import { getAvailableOrders, acceptDelivery, rejectDelivery } from '../../services/riderService'
import { formatPrice, formatDate } from '../../utils/constants'
import { StatsCardSkeleton, ListSkeleton } from '../../components/LoadingSkeleton'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'

export default function RiderDashboard() {
  const [stats, setStats] = useState(null)
  const [availableOrders, setAvailableOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)
  const { user } = useSelector((state) => state.auth)

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [statsRes, availableRes] = await Promise.all([
        getRiderStats(),
        getAvailableOrders(),
      ])
      setStats(statsRes.data)
      setAvailableOrders(availableRes.data?.data || availableRes.data || [])
    } catch (err) {
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  useEffect(() => {
    if (!user) return
    const socket = io('/', { withCredentials: true, transports: ['websocket', 'polling'] })
    socket.on('connect', () => socket.emit('join', user._id))
    socket.on('new_order', () => fetchData())
    socket.on('order_updated', () => fetchData())
    return () => socket.disconnect()
  }, [user, fetchData])

  const handleAccept = async (orderId) => {
    try {
      setActionLoading(orderId)
      await acceptDelivery(orderId)
      toast.success('Delivery accepted!')
      fetchData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept delivery')
    } finally {
      setActionLoading(null)
    }
  }

  const handleReject = async (orderId) => {
    try {
      setActionLoading(orderId)
      await rejectDelivery(orderId)
      toast.success('Delivery rejected')
      fetchData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject delivery')
    } finally {
      setActionLoading(null)
    }
  }

  const currentDelivery = stats?.currentDelivery || null

  const statCards = [
    {
      label: 'Total Deliveries', value: stats?.totalDeliveries ?? 0,
      icon: HiOutlineTruck, color: 'from-blue-500 to-blue-600',
    },
    {
      label: 'Total Earnings', value: formatPrice(stats?.totalEarnings ?? 0),
      icon: HiOutlineCurrencyDollar, color: 'from-green-500 to-green-600',
    },
    {
      label: 'Available Deliveries', value: stats?.availableCount ?? availableOrders.length ?? 0,
      icon: HiOutlineShoppingBag, color: 'from-purple-500 to-purple-600',
    },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">Rider Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Welcome back, {user?.name || 'Rider'}</p>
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

      {currentDelivery && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-2xl border-2 border-orange-500/30 dark:border-orange-500/20 p-5"
        >
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Active Delivery</h2>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-bold text-gray-900 dark:text-gray-100">#{currentDelivery._id?.slice(-6)}</span>
                <StatusBadge status={currentDelivery.status} />
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1">
                <HiOutlineBuildingStorefront className="w-4 h-4" />
                {currentDelivery.restaurant?.name || 'N/A'}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1">
                <HiOutlineMapPin className="w-4 h-4" />
                {currentDelivery.deliveryAddress?.address || 'N/A'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{formatPrice(currentDelivery.totalAmount)}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(currentDelivery.createdAt)}</p>
            </div>
          </div>
        </motion.div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Available Deliveries</h2>
          <span className="text-sm text-gray-500 dark:text-gray-400">{availableOrders.length} available</span>
        </div>
        {loading ? (
          <ListSkeleton count={3} />
        ) : availableOrders.length === 0 ? (
          <EmptyState
            icon={HiOutlineShoppingBag}
            title="No available deliveries"
            description="New orders will appear here when restaurants mark them ready"
          />
        ) : (
          <div className="space-y-3">
            {availableOrders.map((order, idx) => (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-700"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-gray-900 dark:text-gray-100">#{order._id?.slice(-6)}</span>
                      <StatusBadge status={order.status} />
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400 flex items-center gap-1">
                      <HiOutlineBuildingStorefront className="w-3.5 h-3.5" />
                      {order.restaurant?.name || 'N/A'}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400 flex items-center gap-1">
                      <HiOutlineMapPin className="w-3.5 h-3.5" />
                      {order.deliveryAddress?.address || 'N/A'}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {(order.items || []).length} items | {formatPrice(order.totalAmount)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAccept(order._id)}
                      disabled={actionLoading === order._id}
                      className="flex items-center gap-1 px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl text-xs font-semibold transition-all disabled:opacity-50"
                    >
                      <HiOutlineCheckCircle className="w-4 h-4" />
                      Accept
                    </button>
                    <button
                      onClick={() => handleReject(order._id)}
                      disabled={actionLoading === order._id}
                      className="flex items-center gap-1 px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-semibold transition-all disabled:opacity-50"
                    >
                      <HiOutlineXCircle className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}
