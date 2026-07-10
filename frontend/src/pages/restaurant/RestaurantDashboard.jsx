import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import {
  HiOutlineShoppingBag, HiOutlineCurrencyDollar, HiOutlineClock,
  HiOutlineCheckCircle, HiOutlineFire, HiOutlineArrowRight,
} from 'react-icons/hi2'
import { getRestaurantStats } from '../../services/dashboardService'
import { getSalesChart, getPopularFoods } from '../../services/restaurantService'
import { formatPrice } from '../../utils/constants'
import { StatsCardSkeleton, ListSkeleton } from '../../components/LoadingSkeleton'
import StatusBadge from '../../components/StatusBadge'

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function RestaurantDashboard() {
  const [stats, setStats] = useState(null)
  const [salesData, setSalesData] = useState([])
  const [popularFoods, setPopularFoods] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAllData()
  }, [])

  const fetchAllData = async () => {
    try {
      setLoading(true)
      const [statsRes, salesRes, popularRes] = await Promise.allSettled([
        getRestaurantStats(),
        getSalesChart(),
        getPopularFoods(),
      ])
      setStats(statsRes.value?.data?.data || statsRes.value?.data)
      setSalesData(salesRes.value?.data?.data || salesRes.value?.data || [])
      setPopularFoods(popularRes.value?.data?.data || popularRes.value?.data || [])
    } catch (err) {
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      label: 'Total Orders', value: stats?.totalOrders ?? 0,
      icon: HiOutlineShoppingBag, color: 'from-blue-500 to-blue-600',
    },
    {
      label: 'Revenue', value: formatPrice(stats?.totalRevenue ?? 0),
      icon: HiOutlineCurrencyDollar, color: 'from-green-500 to-green-600',
    },
    {
      label: 'Pending Orders', value: stats?.pendingOrders ?? 0,
      icon: HiOutlineClock, color: 'from-yellow-500 to-yellow-600',
    },
    {
      label: 'Completed Orders', value: stats?.completedOrders ?? 0,
      icon: HiOutlineCheckCircle, color: 'from-emerald-500 to-emerald-600',
    },
  ]

  const maxSales = Math.max(...(salesData || []).map((d) => d.total), 1)

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">Restaurant Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Overview of your restaurant performance</p>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Sales Chart</h2>
          </div>
          {salesData.length > 0 ? (
            <div className="flex items-end gap-2 h-48">
              {salesData.map((day, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                    {formatPrice(day.total)}
                  </span>
                  <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden" style={{ height: '120px' }}>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${(day.total / maxSales) * 100}%` }}
                      transition={{ duration: 0.8, delay: idx * 0.05 }}
                      className="w-full bg-gradient-to-t from-orange-400 to-orange-500 rounded-lg"
                    />
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{DAYS[day.day] || `Day ${day.day}`}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 dark:text-gray-500 text-center py-12">No sales data available yet</p>
          )}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            <HiOutlineFire className="w-5 h-5 inline mr-2 text-orange-500" />
            Popular Foods
          </h2>
          {loading ? (
            <ListSkeleton count={4} />
          ) : popularFoods.length > 0 ? (
            <div className="space-y-3">
              {popularFoods.slice(0, 5).map((food, idx) => (
                <div key={food._id} className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                  <span className="text-sm font-bold text-gray-400 dark:text-gray-500 w-6">#{idx + 1}</span>
                  {food.image ? (
                    <img src={food.image} alt={food.name} className="w-10 h-10 rounded-lg object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                      <HiOutlineFire className="w-5 h-5 text-gray-400" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{food.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{food.orderCount || 0} orders</p>
                  </div>
                  <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{formatPrice(food.price)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 dark:text-gray-500 text-center py-8">No popular foods yet</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Today&apos;s Orders</h2>
            <Link to="/restaurant/orders" className="text-sm text-orange-500 hover:text-orange-600 font-medium flex items-center gap-1">
              View All <HiOutlineArrowRight className="w-4 h-4" />
            </Link>
          </div>
          {loading ? (
            <ListSkeleton count={3} />
          ) : stats?.todayOrders?.length > 0 ? (
            <div className="space-y-3">
              {stats.todayOrders.slice(0, 5).map((order) => (
                <div key={order._id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">#{order._id?.slice(-6)}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{order.items?.length || 0} items</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{formatPrice(order.totalAmount)}</p>
                    <StatusBadge status={order.status} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 dark:text-gray-500 text-center py-8">No orders today</p>
          )}
        </div>

      </div>
    </motion.div>
  )
}
