import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { HiOutlineCube, HiOutlineShoppingBag, HiOutlineCurrencyDollar, HiOutlineUsers, HiOutlineClock, HiOutlineCheckCircle } from 'react-icons/hi2'
import { getAdminStats } from '../../services/dashboardService'
import { formatPrice } from '../../utils/constants'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      setLoading(true)
      const { data } = await getAdminStats()
      setStats(data.data || data)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load dashboard stats')
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    { label: 'Total Foods', value: stats?.totalFoods ?? 0, icon: HiOutlineCube, color: 'from-blue-500 to-blue-600' },
    { label: 'Total Orders', value: stats?.totalOrders ?? 0, icon: HiOutlineShoppingBag, color: 'from-purple-500 to-purple-600' },
    { label: 'Pending Orders', value: stats?.pendingOrders ?? 0, icon: HiOutlineClock, color: 'from-yellow-500 to-yellow-600' },
    { label: 'Delivered Orders', value: stats?.deliveredOrders ?? 0, icon: HiOutlineCheckCircle, color: 'from-green-500 to-green-600' },
    { label: 'Total Customers', value: stats?.totalUsers ?? 0, icon: HiOutlineUsers, color: 'from-orange-500 to-orange-600' },
    { label: 'Revenue', value: formatPrice(stats?.totalRevenue ?? 0), icon: HiOutlineCurrencyDollar, color: 'from-emerald-500 to-emerald-600' },
  ]

  const quickActions = [
    { label: 'Manage Foods', to: '/admin/dashboard/foods', desc: 'Add or edit menu items' },
    { label: 'View Orders', to: '/admin/dashboard/orders', desc: 'Track and manage orders' },
    { label: 'Manage Users', to: '/admin/dashboard/users', desc: 'View and manage users' },
    { label: 'Categories', to: '/admin/dashboard/categories', desc: 'Manage food categories' },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Overview of your food delivery platform</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 animate-pulse">
              <div className="w-11 h-11 bg-gray-200 dark:bg-gray-700 rounded-xl mb-4" />
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24 mb-2" />
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-16" />
            </div>
          ))
        ) : (
          statCards.map((card) => (
            <motion.div
              key={card.label}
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
          ))
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {quickActions.map((action) => (
            <Link
              key={action.label}
              to={action.to}
              className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors group"
            >
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{action.label}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{action.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </motion.div>
  )
}