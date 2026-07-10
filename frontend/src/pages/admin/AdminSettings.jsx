import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { HiOutlineSun, HiOutlineMoon, HiOutlineCog6Tooth } from 'react-icons/hi2'
import { useTheme } from '../../context/ThemeContext'

export default function AdminSettings() {
  const { darkMode, toggleDarkMode } = useTheme()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    siteName: 'FoodExpress',
    supportPhone: '',
    deliveryFee: '',
    minOrder: '',
  })

  useEffect(() => {
    const saved = localStorage.getItem('adminSettings')
    if (saved) {
      try {
        setForm((prev) => ({ ...prev, ...JSON.parse(saved) }))
      } catch {}
    }
  }, [])

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      setSaving(true)
      await new Promise((resolve) => setTimeout(resolve, 600))
      localStorage.setItem('adminSettings', JSON.stringify(form))
      toast.success('Settings saved successfully')
    } catch {
      toast.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage platform configuration</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
          <HiOutlineCog6Tooth className="w-5 h-5 text-orange-500" />
          General Settings
        </h2>
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Site Name</label>
            <input type="text" value={form.siteName} onChange={handleChange('siteName')} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-orange-400 focus:border-transparent outline-none text-sm" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Support Phone (WhatsApp)</label>
            <input type="text" value={form.supportPhone} onChange={handleChange('supportPhone')} placeholder="+1234567890" className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-orange-400 focus:border-transparent outline-none text-sm" />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Used for WhatsApp support button</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Delivery Fee ($)</label>
              <input type="number" step="0.01" value={form.deliveryFee} onChange={handleChange('deliveryFee')} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-orange-400 focus:border-transparent outline-none text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Minimum Order ($)</label>
              <input type="number" step="0.01" value={form.minOrder} onChange={handleChange('minOrder')} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-orange-400 focus:border-transparent outline-none text-sm" />
            </div>
          </div>

          <div className="pt-2">
            <button type="submit" disabled={saving} className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-400 text-white font-medium rounded-xl transition-colors text-sm">
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Appearance</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Dark Mode</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Toggle dark mode for the admin panel</p>
          </div>
          <button
            onClick={toggleDarkMode}
            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${darkMode ? 'bg-orange-500' : 'bg-gray-300 dark:bg-gray-600'}`}
          >
            <span className={`inline-flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-sm transition-transform ${darkMode ? 'translate-x-6' : 'translate-x-1'}`}>
              {darkMode ? <HiOutlineMoon className="w-3 h-3 text-gray-700" /> : <HiOutlineSun className="w-3 h-3 text-yellow-500" />}
            </span>
          </button>
        </div>
      </div>
    </motion.div>
  )
}