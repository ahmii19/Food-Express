import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { HiOutlineMagnifyingGlass, HiOutlineChevronDown, HiTruck, HiCheckCircle, HiXCircle, HiClock } from 'react-icons/hi2'
import { getAllOrders, updateOrderStatus } from '../../services/orderService'
import { formatPrice, formatDate } from '../../utils/constants'
import Pagination from '../../components/Pagination'
import { TableSkeleton } from '../../components/LoadingSkeleton'

const getImageUrl = (img) => {
  if (!img) return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'
  if (img.startsWith('http://') || img.startsWith('https://')) return img
  if (img.startsWith('/uploads/')) return img
  return '/uploads/' + img
}

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'preparing', label: 'Preparing' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

const VALID_TRANSITIONS = {
  pending: ['accepted', 'cancelled'],
  accepted: ['preparing', 'cancelled'],
  preparing: ['out_for_delivery', 'cancelled'],
  out_for_delivery: ['delivered', 'cancelled'],
  delivered: [],
  cancelled: [],
}

const STATUS_STYLES = {
  pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  accepted: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  preparing: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
  out_for_delivery: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  delivered: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [expanded, setExpanded] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true)
      const params = { page, limit: 10 }
      if (statusFilter) params.status = statusFilter
      if (search.trim()) params.search = search.trim()
      const { data } = await getAllOrders(params)
      setOrders(data.data || [])
      setTotalPages(data.pagination?.totalPages || data.pagination?.pages || 1)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load orders')
    } finally {
      setLoading(false)
    }
  }, [page, statusFilter, search])

  useEffect(() => { fetchOrders() }, [fetchOrders])

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId)
    try {
      await updateOrderStatus(orderId, newStatus)
      toast.success(`Order status updated to ${newStatus.replace(/_/g, ' ')}`)
      fetchOrders()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status')
    } finally {
      setUpdatingId(null)
    }
  }

  const getValidStatuses = (currentStatus) => {
    return VALID_TRANSITIONS[currentStatus] || []
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">Orders</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage all platform orders</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <HiOutlineMagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} placeholder="Search by order ID, invoice, or customer..." className="w-full pl-11 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all" />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }} className="px-3 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent outline-none text-gray-700 dark:text-gray-300">
          {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={8} cols={7} />
      ) : orders.length === 0 ? (
        <div className="text-center py-16 text-gray-400 dark:text-gray-500">No orders found</div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-700">
                  <th className="text-left py-4 px-4 text-gray-500 dark:text-gray-400 font-medium">Order ID</th>
                  <th className="text-left py-4 px-4 text-gray-500 dark:text-gray-400 font-medium">Customer</th>
                  <th className="text-left py-4 px-4 text-gray-500 dark:text-gray-400 font-medium">Phone</th>
                  <th className="text-left py-4 px-4 text-gray-500 dark:text-gray-400 font-medium">Items</th>
                  <th className="text-left py-4 px-4 text-gray-500 dark:text-gray-400 font-medium">Total</th>
                  <th className="text-left py-4 px-4 text-gray-500 dark:text-gray-400 font-medium">Payment</th>
                  <th className="text-left py-4 px-4 text-gray-500 dark:text-gray-400 font-medium">Status</th>
                  <th className="text-left py-4 px-4 text-gray-500 dark:text-gray-400 font-medium">Date</th>
                  <th className="text-right py-4 px-4 text-gray-500 dark:text-gray-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const validStatuses = getValidStatuses(order.status)
                  return (
                    <>
                      <tr key={order._id} className="border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                        <td className="py-3 px-4 font-medium text-gray-900 dark:text-gray-100">#{order._id?.slice(-6)}</td>
                        <td className="py-3 px-4 text-gray-700 dark:text-gray-300">{order.user?.name || 'N/A'}</td>
                        <td className="py-3 px-4 text-gray-700 dark:text-gray-300">{order.shippingAddress?.phone || order.user?.phone || 'N/A'}</td>
                        <td className="py-3 px-4 text-gray-700 dark:text-gray-300">{order.orderItems?.length || 0}</td>
                        <td className="py-3 px-4 font-medium text-gray-900 dark:text-gray-100">{formatPrice(order.totalPrice)}</td>
                        <td className="py-3 px-4 text-gray-700 dark:text-gray-300 capitalize">{order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod}</td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_STYLES[order.status] || 'bg-gray-100 text-gray-700'}`}>{order.status?.replace(/_/g, ' ')}</span>
                        </td>
                        <td className="py-3 px-4 text-gray-500 dark:text-gray-400 text-xs">{formatDate(order.createdAt)}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-1">
                            <select
                              value=""
                              disabled={validStatuses.length === 0 || updatingId === order._id}
                              onChange={(e) => { if (e.target.value) handleStatusChange(order._id, e.target.value) }}
                              className="px-2 py-1 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-orange-400 text-gray-700 dark:text-gray-300 disabled:opacity-40"
                            >
                              <option value="" disabled>{validStatuses.length === 0 ? 'No actions' : 'Change status'}</option>
                              {validStatuses.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                            </select>
                            <button onClick={() => setExpanded(expanded === order._id ? null : order._id)} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                              <HiOutlineChevronDown className={`w-4 h-4 transition-transform ${expanded === order._id ? 'rotate-180' : ''}`} />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {expanded === order._id && (
                        <tr key={`${order._id}-detail`} className="bg-gray-50 dark:bg-gray-800/30">
                          <td colSpan={9} className="p-4">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                              <div>
                                <span className="text-gray-500 dark:text-gray-400 block">Customer</span>
                                <span className="text-gray-900 dark:text-gray-100">{order.user?.name || 'N/A'}</span>
                                <span className="text-gray-500 block text-xs">{order.user?.email || ''}</span>
                              </div>
                              <div>
                                <span className="text-gray-500 dark:text-gray-400 block">Phone</span>
                                <span className="text-gray-900 dark:text-gray-100">{order.shippingAddress?.phone || order.user?.phone || 'N/A'}</span>
                              </div>
                              <div>
                                <span className="text-gray-500 dark:text-gray-400 block">Delivery Address</span>
                                {order.shippingAddress ? (
                                  <span className="text-gray-900 dark:text-gray-100">
                                    {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}
                                  </span>
                                ) : (
                                  <span className="text-gray-400">N/A</span>
                                )}
                              </div>
                              <div>
                                <span className="text-gray-500 dark:text-gray-400 block">Payment</span>
                                <span className="text-gray-900 dark:text-gray-100 capitalize">{order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod}</span>
                                <span className={`text-xs font-semibold ${order.paymentStatus === 'paid' ? 'text-green-500' : 'text-yellow-500'}`}>
                                  {order.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
                                </span>
                              </div>
                              <div className="col-span-2 sm:col-span-4">
                                <span className="text-gray-500 dark:text-gray-400 block mb-2">Order Items</span>
                                <div className="space-y-2">
                                  {order.orderItems?.map((item, idx) => (
                                    <div key={idx} className="flex items-center gap-3">
                                      <img src={getImageUrl(item.image)} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                                      <div className="flex-1 flex justify-between text-sm">
                                        <span className="text-gray-900 dark:text-gray-100">{item.name} x{item.quantity}</span>
                                        <span className="font-medium text-gray-900 dark:text-gray-100">{formatPrice(item.price * item.quantity)}</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 space-y-1 text-sm">
                                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                    <span>Subtotal</span>
                                    <span>{formatPrice(order.itemsPrice)}</span>
                                  </div>
                                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                    <span>Delivery Fee</span>
                                    <span>{formatPrice(order.deliveryFee)}</span>
                                  </div>
                                  {order.discountAmount > 0 && (
                                    <div className="flex justify-between text-green-600">
                                      <span>Discount Applied</span>
                                      <span>-{formatPrice(order.discountAmount)}</span>
                                    </div>
                                  )}
                                  <div className="flex justify-between font-bold text-gray-900 dark:text-gray-100 pt-1 border-t border-gray-200 dark:border-gray-700">
                                    <span>Grand Total</span>
                                    <span>{formatPrice(order.totalPrice)}</span>
                                  </div>
                                </div>
                              </div>
                              <div>
                                <span className="text-gray-500 dark:text-gray-400 block">Invoice</span>
                                <span className="text-gray-900 dark:text-gray-100">{order.invoiceNumber || 'N/A'}</span>
                              </div>
                              <div>
                                <span className="text-gray-500 dark:text-gray-400 block">Order Date</span>
                                <span className="text-gray-900 dark:text-gray-100">{formatDate(order.createdAt)}</span>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700">
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </div>
      )}

    </motion.div>
  )
}
