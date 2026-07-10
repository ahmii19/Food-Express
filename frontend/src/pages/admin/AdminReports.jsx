import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { HiOutlineCurrencyDollar, HiOutlineShoppingBag, HiOutlineBuildingStorefront, HiOutlineCube, HiOutlineArrowDownTray, HiOutlineDocumentArrowDown } from 'react-icons/hi2'
import { getAdminStats } from '../../services/dashboardService'
import { formatPrice } from '../../utils/constants'
import { StatsCardSkeleton, ListSkeleton } from '../../components/LoadingSkeleton'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function AdminReports() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      setLoading(true)
      const { data } = await getAdminStats()
      setStats(data)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load reports')
    } finally {
      setLoading(false)
    }
  }

  const handleExport = (type) => {
    toast.success(`${type} export started`)
  }

  const monthlyRevenue = stats?.monthlyRevenue || []
  const maxRevenue = Math.max(...monthlyRevenue.map((m) => m.revenue), 1)
  const topFoods = stats?.topFoods || []
  const topRestaurants = stats?.topRestaurants || []

  const statCards = [
    { label: 'Total Revenue', value: formatPrice(stats?.totalRevenue ?? 0), icon: HiOutlineCurrencyDollar, color: 'from-green-500 to-green-600' },
    { label: 'Total Orders', value: stats?.totalOrders ?? 0, icon: HiOutlineShoppingBag, color: 'from-purple-500 to-purple-600' },
    { label: 'Total Foods', value: stats?.totalFoods ?? 0, icon: HiOutlineCube, color: 'from-blue-500 to-blue-600' },
    { label: 'Total Restaurants', value: stats?.totalRestaurants ?? 0, icon: HiOutlineBuildingStorefront, color: 'from-teal-500 to-teal-600' },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">Reports</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Platform analytics and insights</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => handleExport('CSV')} className="flex items-center gap-2 px-3 py-2 text-sm font-medium bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors">
            <HiOutlineArrowDownTray className="w-4 h-4" /> Export CSV
          </button>
          <button onClick={() => handleExport('PDF')} className="flex items-center gap-2 px-3 py-2 text-sm font-medium bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors">
            <HiOutlineDocumentArrowDown className="w-4 h-4" /> Export PDF
          </button>
        </div>
      </div>

      {loading ? (
        <StatsCardSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <motion.div
              key={card.label}
              whileHover={{ y: -2 }}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5"
            >
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-4 shadow-lg`}>
                <card.icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">{card.label}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">{card.value}</p>
            </motion.div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Monthly Sales</h2>
          {monthlyRevenue.length > 0 ? (
            <div className="flex items-end gap-2 h-48">
              {monthlyRevenue.map((month, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">{formatPrice(month.revenue)}</span>
                  <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden" style={{ height: '120px' }}>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${(month.revenue / maxRevenue) * 100}%` }}
                      transition={{ duration: 0.8, delay: idx * 0.05 }}
                      className="w-full bg-gradient-to-t from-orange-400 to-orange-500 rounded-lg"
                    />
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{MONTHS[month.month - 1] || month.month}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 dark:text-gray-500 text-center py-12">No sales data available</p>
          )}
        </div>

        <div className="space-y-6">
          {loading ? (
            <ListSkeleton count={5} />
          ) : (
            <>
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Top Selling Foods</h2>
                {topFoods.length > 0 ? (
                  <div className="space-y-3">
                    {topFoods.map((food, idx) => (
                      <div key={food._id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-bold text-gray-400 dark:text-gray-500 w-5">#{idx + 1}</span>
                          <img src={food.images?.[0]?.url || food.image?.url || 'https://placehold.co/36x36/f97316/white?text=F'} alt={food.name} className="w-9 h-9 rounded-lg object-cover" />
                          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{food.name}</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{food.totalSold ?? food.sales ?? 0} sold</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 dark:text-gray-500 text-center py-8">No data available</p>
                )}
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Top Restaurants</h2>
                {topRestaurants.length > 0 ? (
                  <div className="space-y-3">
                    {topRestaurants.map((r, idx) => (
                      <div key={r._id} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-bold text-gray-400 dark:text-gray-500 w-5">#{idx + 1}</span>
                          <img src={r.logo?.url || 'https://placehold.co/36x36/f97316/white?text=R'} alt={r.name} className="w-9 h-9 rounded-lg object-cover" />
                          <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{r.name}</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{formatPrice(r.revenue ?? 0)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 dark:text-gray-500 text-center py-8">No data available</p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  )
}