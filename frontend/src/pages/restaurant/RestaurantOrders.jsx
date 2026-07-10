import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { io } from 'socket.io-client'
import { useSelector } from 'react-redux'
import {
  HiOutlineShoppingBag, HiOutlineCheckCircle, HiOutlineXCircle,
  HiOutlineClock, HiOutlineTruck, HiOutlineCube,
} from 'react-icons/hi2'
import { getRestaurantOrders, updateOrderStatus } from '../../services/orderService'
import { formatPrice, formatDate } from '../../utils/constants'
import { StatsCardSkeleton, ListSkeleton } from '../../components/LoadingSkeleton'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'

const TABS = ['All', 'Pending', 'Accepted', 'Preparing', 'Ready', 'Delivered', 'Cancelled']
const ORDERS_STAT_CARDS = [
  { key: 'total', label: 'Total Orders', icon: HiOutlineShoppingBag, color: 'from-blue-500 to-blue-600' },
  { key: 'pending', label: 'Pending', icon: HiOutlineClock, color: 'from-yellow-500 to-yellow-600' },
  { key: 'preparing', label: 'Preparing', icon: HiOutlineCube, color: 'from-indigo-500 to-indigo-600' },
  { key: 'delivered', label: 'Delivered', icon: HiOutlineCheckCircle, color: 'from-green-500 to-green-600' },
]

export default function RestaurantOrders() {
  const [orders, setOrders] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('All')
  const [actionLoading, setActionLoading] = useState(null)
  const { user } = useSelector((state) => state.auth)

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true)
      const { data } = await getRestaurantOrders()
      setOrders(data?.data?.orders || data?.orders || [])
      setStats(data?.data?.stats || data?.stats || null)
    } catch (err) {
      toast.error('Failed to load orders')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  useEffect(() => {
    if (!user) return
    const socket = io('/', { withCredentials: true, transports: ['websocket', 'polling'] })
    socket.on('connect', () => socket.emit('join', user._id))
    socket.on('new_order', () => fetchOrders())
    socket.on('order_updated', () => fetchOrders())
    return () => socket.disconnect()
  }, [user, fetchOrders])

  const handleStatusUpdate = async (orderId, status) => {
    try {
      setActionLoading(`${orderId}-${status}`)
      await updateOrderStatus(orderId, status)
      toast.success(`Order ${status} successfully`)
      fetchOrders()
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to ${status} order`)
    } finally {
      setActionLoading(null)
    }
  }

  const filteredOrders = activeTab === 'All'
    ? (orders || [])
    : (orders || []).filter((o) => o.status?.toLowerCase() === activeTab.toLowerCase())

  const getActionsForStatus = (order) => {
    const status = order.status?.toLowerCase()
    const actions = []

    if (status === 'pending') {
      actions.push(
        { label: 'Accept', status: 'accepted', color: 'bg-green-500 hover:bg-green-600 text-white' },
        { label: 'Reject', status: 'cancelled', color: 'bg-red-500 hover:bg-red-600 text-white' },
      )
    } else if (status === 'accepted') {
      actions.push(
        { label: 'Mark Preparing', status: 'preparing', color: 'bg-yellow-500 hover:bg-yellow-600 text-white' },
      )
    } else if (status === 'preparing') {
      actions.push(
        { label: 'Mark Ready', status: 'ready', color: 'bg-blue-500 hover:bg-blue-600 text-white' },
      )
    } else if (status === 'ready') {
      actions.push(
        { label: 'Mark Completed', status: 'completed', color: 'bg-green-500 hover:bg-green-600 text-white' },
      )
    }

    return actions
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">Orders</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage incoming and active orders</p>
      </div>

      {loading ? (
        <StatsCardSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {ORDERS_STAT_CARDS.map((card) => (
            <motion.div
              key={card.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4"
            >
              <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center shadow-lg mb-3`}>
                <card.icon className="w-4 h-4 text-white" />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">{card.label}</p>
              <p className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-0.5">
                {stats ? stats[card.key] ?? 0 : 0}
              </p>
            </motion.div>
          ))}
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-2">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === tab
                ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/25'
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <ListSkeleton count={5} />
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          icon={HiOutlineShoppingBag}
          title="No orders found"
          description={activeTab === 'All' ? 'No orders have been placed yet' : `No ${activeTab.toLowerCase()} orders`}
        />
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order, idx) => (
            <motion.div
              key={order._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5"
            >
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      #{order._id?.slice(-6)}
                    </h3>
                    <StatusBadge status={order.status} />
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(order.createdAt)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                    <span className="font-medium">Customer:</span> {order.user?.name || 'N/A'}
                  </p>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {(order.items || []).map((item, i) => (
                      <span key={i} className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded-lg">
                        {item.food?.name || item.name} x{item.quantity}
                      </span>
                    ))}
                  </div>
                  {order.note && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 italic mb-2">
                      Note: {order.note}
                    </p>
                  )}
                  <p className="text-base font-bold text-gray-900 dark:text-gray-100">
                    {formatPrice(order.totalAmount)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 lg:flex-col lg:items-end">
                  {getActionsForStatus(order).map((action) => (
                    <button
                      key={action.status}
                      onClick={() => handleStatusUpdate(order._id, action.status)}
                      disabled={actionLoading === `${order._id}-${action.status}`}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${action.color}`}
                    >
                      {actionLoading === `${order._id}-${action.status}` ? 'Updating...' : action.label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  )
}
