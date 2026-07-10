import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiOutlinePhoto, HiOutlineArrowUpTray, HiOutlineBuildingStorefront,
  HiOutlinePower,
} from 'react-icons/hi2'
import { getMyRestaurant, updateRestaurant, updateStatus } from '../../services/restaurantService'
import { TextSkeleton } from '../../components/LoadingSkeleton'

const STATUS_OPTIONS = [
  { value: 'open', label: 'Open', color: 'bg-green-500', textColor: 'text-green-600 dark:text-green-400' },
  { value: 'busy', label: 'Busy', color: 'bg-yellow-500', textColor: 'text-yellow-600 dark:text-yellow-400' },
  { value: 'closed', label: 'Closed', color: 'bg-red-500', textColor: 'text-red-600 dark:text-red-400' },
]

export default function RestaurantSettings() {
  const [restaurant, setRestaurant] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    name: '', description: '', contactPhone: '', contactEmail: '',
    deliveryFee: '', minimumOrder: '',
    openingTime: '', closingTime: '',
    logo: null, banner: null,
  })
  const [logoPreview, setLogoPreview] = useState('')
  const [bannerPreview, setBannerPreview] = useState('')
  const [restaurantStatus, setRestaurantStatus] = useState('open')
  const [statusLoading, setStatusLoading] = useState(false)

  const fetchRestaurant = useCallback(async () => {
    try {
      setLoading(true)
      const { data } = await getMyRestaurant()
      setRestaurant(data)
      setRestaurantStatus(data.status || 'open')
      setForm({
        name: data.name || '',
        description: data.description || '',
        contactPhone: data.contactPhone || '',
        contactEmail: data.contactEmail || '',
        deliveryFee: data.deliveryFee ?? '',
        minimumOrder: data.minimumOrder ?? '',
        openingTime: data.openingTime || '',
        closingTime: data.closingTime || '',
        logo: null,
        banner: null,
      })
      setLogoPreview(data.logo || '')
      setBannerPreview(data.banner || '')
    } catch (err) {
      toast.error('Failed to load restaurant settings')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchRestaurant() }, [fetchRestaurant])

  const handleImageChange = (field, file) => {
    setForm((prev) => ({ ...prev, [field]: file }))
    const reader = new FileReader()
    reader.onload = (e) => {
      if (field === 'logo') setLogoPreview(e.target.result)
      else setBannerPreview(e.target.result)
    }
    if (file) reader.readAsDataURL(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setSaving(true)
      const formData = new FormData()
      Object.entries(form).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          formData.append(key, value)
        }
      })
      await updateRestaurant(restaurant._id, formData)
      toast.success('Settings saved successfully')
      fetchRestaurant()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const handleStatusChange = async (status) => {
    try {
      setStatusLoading(true)
      await updateStatus(restaurant._id, status)
      setRestaurantStatus(status)
      toast.success(`Restaurant is now ${status}`)
    } catch (err) {
      toast.error('Failed to update status')
    } finally {
      setStatusLoading(false)
    }
  }

  if (loading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div><h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">Settings</h1></div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 space-y-4">
          <TextSkeleton lines={8} />
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your restaurant profile and preferences</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6"
      >
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Restaurant Status</h2>
        <div className="flex flex-wrap gap-3">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleStatusChange(opt.value)}
              disabled={statusLoading || restaurantStatus === opt.value}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all ${
                restaurantStatus === opt.value
                  ? `${opt.color} text-white shadow-lg`
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <HiOutlinePower className={`w-4 h-4 ${restaurantStatus === opt.value ? 'animate-pulse' : ''}`} />
              {opt.label}
            </button>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 space-y-5">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Restaurant Profile</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Restaurant Name</label>
              <input
                type="text" className="input-field"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contact Phone</label>
              <input
                type="tel" className="input-field"
                value={form.contactPhone}
                onChange={(e) => setForm((p) => ({ ...p, contactPhone: e.target.value }))}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
              <textarea
                className="input-field" rows={3}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contact Email</label>
              <input
                type="email" className="input-field"
                value={form.contactEmail}
                onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Delivery Fee ($)</label>
              <input
                type="number" step="0.01" min="0" className="input-field"
                value={form.deliveryFee}
                onChange={(e) => setForm((p) => ({ ...p, deliveryFee: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Minimum Order ($)</label>
              <input
                type="number" step="0.01" min="0" className="input-field"
                value={form.minimumOrder}
                onChange={(e) => setForm((p) => ({ ...p, minimumOrder: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Opening Time</label>
              <input
                type="time" className="input-field"
                value={form.openingTime}
                onChange={(e) => setForm((p) => ({ ...p, openingTime: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Closing Time</label>
              <input
                type="time" className="input-field"
                value={form.closingTime}
                onChange={(e) => setForm((p) => ({ ...p, closingTime: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <HiOutlinePhoto className="w-4 h-4 inline mr-1" /> Logo
              </label>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <HiOutlineArrowUpTray className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">Upload</span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageChange('logo', e.target.files[0])} />
                </label>
                {logoPreview && (
                  <img src={logoPreview} alt="Logo" className="w-14 h-14 rounded-xl object-cover border border-gray-200 dark:border-gray-600" />
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                <HiOutlinePhoto className="w-4 h-4 inline mr-1" /> Banner
              </label>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <HiOutlineArrowUpTray className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">Upload</span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageChange('banner', e.target.files[0])} />
                </label>
                {bannerPreview && (
                  <img src={bannerPreview} alt="Banner" className="w-24 h-14 rounded-xl object-cover border border-gray-200 dark:border-gray-600" />
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}
