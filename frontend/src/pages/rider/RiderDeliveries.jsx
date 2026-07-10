import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useSelector } from 'react-redux'
import { io } from 'socket.io-client'
import {
  HiOutlineTruck, HiOutlineCheckCircle, HiOutlineClock,
  HiOutlineMapPin, HiOutlineBuildingStorefront, HiOutlineUser,
  HiOutlineCube,
} from 'react-icons/hi2'
import { getRiderOrders } from '../../services/orderService'
import { getAvailableOrders, acceptDelivery, updateDeliveryStatus } from '../../services/riderService'
import { formatPrice, formatDate } from '../../utils/constants'
import { ListSkeleton } from '../../components/LoadingSkeleton'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'

const TABS = ['Available', 'Accepted', 'Completed']

export default function RiderDeliveries() {
  const [orders, setOrders] = useState([])
  const [availableOrders, setAvailableOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)
  const [activeTab, setActiveTab] = useState('Available')
  const { user } = useSelector((state) => state.auth)

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true)
      const [ordersRes, availRes] = await Promise.all([
        getRiderOrders(),
        getAvailableOrders(),
      ])
      setOrders(Array.isArray(ordersRes.data?.data) ? ordersRes.data.data : [])
      setAvailableOrders(Array.isArray(availRes.data?.data) ? availRes.data.data : [])
    } catch (err) {
      toast.error('Failed to load deliveries')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  useEffect(() => {
    if (!user) return
    const socket = io('/', { withCredentials: true, transports: ['websocket', 'polling'] })
    socket.on('connect', () => socket.emit('join', user._id))
    socket.on('new_order', () => fetchAll())
    socket.on('order_updated', () => fetchAll())
    return () => socket.disconnect()
  }, [user, fetchAll])

  const handleAccept = async (orderId) => {
    try {
      setActionLoading(orderId)
      await acceptDelivery(orderId)
      toast.success('Delivery accepted!')
      fetchAll()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept')
    } finally {
      setActionLoading(null)
    }
  }

  const handleStatusUpdate = async (orderId, status) => {
    try {
      setActionLoading(`${orderId}-${status}`)
      await updateDeliveryStatus(orderId, status)
      toast.success(`Delivery marked as ${status}`)
      fetchAll()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update delivery status')
    } finally {
      setActionLoading(null)
    }
  }

  const acceptedOrders = orders.filter(
    (o) => o.status === 'accepted' || o.status === 'picked_up' || o.status === 'assigned'
  )

  const completedOrders = orders.filter(
    (o) => o.status === 'delivered' || o.status === 'completed'
  )

  const renderAcceptedContent = () => {
    if (loading) return <ListSkeleton count={3} />
    if (acceptedOrders.length === 0) {
      return (
        <EmptyState
          icon={HiOutlineTruck}
          title="No active deliveries"
          description="Accept an available delivery to start"
        />
      )
    }
    return (
      <div className="space-y-4">
        {acceptedOrders.map((order, idx) => (
          <motion.div
            key={order._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5"
          >
            <div className="flex flex-col lg:flex-row lg:items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">#{order._id?.slice(-6)}</h3>
                  <StatusBadge status={order.status} />
                  <span className="text-xs text-gray-500 dark:text-gray-400">{formatDate(order.createdAt)}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                    <HiOutlineBuildingStorefront className="w-4 h-4 shrink-0" />
                    <span className="truncate">{order.restaurant?.name || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                    <HiOutlineUser className="w-4 h-4 shrink-0" />
                    <span className="truncate">{order.user?.name || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                    <HiOutlineMapPin className="w-4 h-4 shrink-0" />
                    <span className="truncate">{order.restaurant?.address || 'Pickup'}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                    <HiOutlineMapPin className="w-4 h-4 shrink-0" />
                    <span className="truncate">{order.deliveryAddress?.address || 'N/A'}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 mt-2">
                  {(order.items || []).map((item, i) => (
                    <span key={i} className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-0.5 rounded-lg">
                      {item.food?.name || item.name} x{item.quantity}
                    </span>
                  ))}
                </div>

                <p className="text-base font-bold text-gray-900 dark:text-gray-100 mt-2">{formatPrice(order.totalAmount)}</p>
              </div>

              <div className="flex flex-wrap gap-2 lg:flex-col lg:items-end">
                {order.status === 'accepted' || order.status === 'assigned' ? (
                  <button
                    onClick={() => handleStatusUpdate(order._id, 'picked_up')}
                    disabled={actionLoading === `${order._id}-picked_up`}
                    className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl text-xs font-semibold transition-all disabled:opacity-50"
                  >
                    {actionLoading === `${order._id}-picked_up` ? 'Updating...' : 'Mark Picked Up'}
                  </button>
                ) : order.status === 'picked_up' ? (
                  <button
                    onClick={() => handleStatusUpdate(order._id, 'delivered')}
                    disabled={actionLoading === `${order._id}-delivered`}
                    className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl text-xs font-semibold transition-all disabled:opacity-50"
                  >
                    {actionLoading === `${order._id}-delivered` ? 'Updating...' : 'Mark Delivered'}
                  </button>
                ) : null}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    )
  }

  const renderCompletedContent = () => {
    if (loading) return <ListSkeleton count={3} />
    if (completedOrders.length === 0) {
      return (
        <EmptyState
          icon={HiOutlineClock}
          title="No completed deliveries"
          description="Your delivery history will appear here"
        />
      )
    }
    return (
      <div className="space-y-3">
        {completedOrders.map((order, idx) => (
          <motion.div
            key={order._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.03 }}
            className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-bold text-gray-900 dark:text-gray-100">#{order._id?.slice(-6)}</span>
                  <StatusBadge status={order.status} />
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {order.restaurant?.name || 'N/A'} &rarr; {order.user?.name || 'N/A'}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{formatDate(order.createdAt)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{formatPrice(order.totalAmount)}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{(order.items || []).length} items</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    )
  }

  const renderAvailableContent = () => {
    if (loading) return <ListSkeleton count={3} />
    if (availableOrders.length === 0) {
      return (
        <EmptyState
          icon={HiOutlineShoppingBag}
          title="No available deliveries"
          description="Check back later for new orders"
        />
      )
    }
    return (
      <div className="space-y-3">
        {availableOrders.map((order, idx) => (
          <motion.div
            key={order._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-bold text-gray-900 dark:text-gray-100">#{order._id?.slice(-6)}</span>
                  <StatusBadge status={order.status} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-gray-600 dark:text-gray-400">
                  <span className="flex items-center gap-1">
                    <HiOutlineBuildingStorefront className="w-3.5 h-3.5" /> {order.restaurant?.name || 'N/A'}
                  </span>
                  <span className="flex items-center gap-1">
                    <HiOutlineUser className="w-3.5 h-3.5" /> {order.user?.name || 'N/A'}
                  </span>
                  <span className="flex items-center gap-1">
                    <HiOutlineMapPin className="w-3.5 h-3.5" /> {order.restaurant?.address || 'Pickup'}
                  </span>
                  <span className="flex items-center gap-1">
                    <HiOutlineMapPin className="w-3.5 h-3.5" /> {order.deliveryAddress?.address || 'N/A'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {(order.items || []).slice(0, 3).map((item, i) => (
                    <span key={i} className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-1.5 py-0.5 rounded">
                      {item.food?.name || item.name}
                    </span>
                  ))}
                  {(order.items || []).length > 3 && (
                    <span className="text-xs text-gray-400">+{order.items.length - 3} more</span>
                  )}
                </div>
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mt-1">{formatPrice(order.totalAmount)}</p>
              </div>
              <button
                onClick={() => handleAccept(order._id)}
                disabled={actionLoading === order._id}
                className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl text-xs font-semibold transition-all disabled:opacity-50 shrink-0"
              >
                {actionLoading === order._id ? 'Accepting...' : 'Accept Delivery'}
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">Deliveries</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your delivery orders</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {TABS.map((tab) => {
          const Icon = tab === 'Available' ? HiOutlineShoppingBag : tab === 'Accepted' ? HiOutlineTruck : HiOutlineClock
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab
                  ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/25'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab}
              {tab === 'Available' && availableOrders.length > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">{availableOrders.length}</span>
              )}
            </button>
          )
        })}
      </div>

      {activeTab === 'Available' && renderAvailableContent()}
      {activeTab === 'Accepted' && renderAcceptedContent()}
      {activeTab === 'Completed' && renderCompletedContent()}
    </motion.div>
  )
}
