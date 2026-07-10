import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  HiOutlineBuildingStorefront, HiOutlineMapPin, HiOutlineClock,
  HiOutlineCheckCircle, HiOutlineXCircle, HiOutlinePencilSquare,
} from 'react-icons/hi2'
import { getMyRestaurant, updateRestaurant } from '../../services/restaurantService'
import { getFoodsByRestaurant } from '../../services/foodService'
import { toggleFoodAvailability } from '../../services/foodService'
import { formatPrice } from '../../utils/constants'
import { CardSkeleton, ListSkeleton } from '../../components/LoadingSkeleton'
import Modal from '../../components/Modal'
import EmptyState from '../../components/EmptyState'

export default function RestaurantMenu() {
  const [restaurant, setRestaurant] = useState(null)
  const [foods, setFoods] = useState([])
  const [loading, setLoading] = useState(true)
  const [toggleLoading, setToggleLoading] = useState(null)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    name: '', description: '', cuisine: '', address: '',
    logo: null, banner: null,
    openingTime: '', closingTime: '',
  })
  const [logoPreview, setLogoPreview] = useState('')
  const [bannerPreview, setBannerPreview] = useState('')

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [restRes, foodsRes] = await Promise.all([
        getMyRestaurant(),
        getFoodsByRestaurant('my'),
      ])
      setRestaurant(restRes.data)
      setFoods(foodsRes.data?.data || foodsRes.data || [])
    } catch (err) {
      toast.error('Failed to load restaurant data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const handleToggleAvailability = async (foodId) => {
    try {
      setToggleLoading(foodId)
      await toggleFoodAvailability(foodId)
      setFoods((prev) =>
        prev.map((f) =>
          f._id === foodId ? { ...f, isAvailable: !f.isAvailable } : f
        )
      )
      toast.success('Availability updated')
    } catch (err) {
      toast.error('Failed to toggle availability')
    } finally {
      setToggleLoading(null)
    }
  }

  const openEditModal = () => {
    if (!restaurant) return
    setForm({
      name: restaurant.name || '',
      description: restaurant.description || '',
      cuisine: restaurant.cuisine || '',
      address: restaurant.address || '',
      logo: null,
      banner: null,
      openingTime: restaurant.openingTime || '',
      closingTime: restaurant.closingTime || '',
    })
    setLogoPreview(restaurant.logo || '')
    setBannerPreview(restaurant.banner || '')
    setEditModalOpen(true)
  }

  const handleImageChange = (field, file) => {
    setForm((prev) => ({ ...prev, [field]: file }))
    const reader = new FileReader()
    reader.onload = (e) => {
      if (field === 'logo') setLogoPreview(e.target.result)
      else setBannerPreview(e.target.result)
    }
    if (file) reader.readAsDataURL(file)
  }

  const handleSave = async (e) => {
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
      toast.success('Restaurant updated successfully')
      setEditModalOpen(false)
      fetchData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update restaurant')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div><h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">My Menu</h1></div>
        <div className="h-40 skeleton rounded-2xl" />
        <CardSkeleton count={4} />
      </motion.div>
    )
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">My Menu</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">View your foods and toggle availability</p>
        </div>
        <button onClick={openEditModal} className="btn-secondary flex items-center gap-2">
          <HiOutlinePencilSquare className="w-4 h-4" />
          Edit Info
        </button>
      </div>

      {restaurant && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden"
        >
          {restaurant.banner && (
            <div className="h-32 sm:h-48 overflow-hidden">
              <img src={restaurant.banner} alt="" className="w-full h-full object-cover" />
            </div>
          )}
          <div className="p-5 flex items-start gap-4 -mt-10 relative">
            {restaurant.logo ? (
              <img src={restaurant.logo} alt={restaurant.name} className="w-20 h-20 rounded-2xl border-4 border-white dark:border-gray-800 object-cover shadow-lg" />
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center border-4 border-white dark:border-gray-800 shadow-lg">
                <HiOutlineBuildingStorefront className="w-10 h-10 text-orange-500" />
              </div>
            )}
            <div className="pt-8 flex-1 min-w-0">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{restaurant.name}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{restaurant.description}</p>
              <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
                {restaurant.cuisine && (
                  <span className="flex items-center gap-1">
                    <HiOutlineBuildingStorefront className="w-3.5 h-3.5" /> {restaurant.cuisine}
                  </span>
                )}
                {restaurant.address && (
                  <span className="flex items-center gap-1">
                    <HiOutlineMapPin className="w-3.5 h-3.5" /> {restaurant.address}
                  </span>
                )}
                {(restaurant.openingTime || restaurant.closingTime) && (
                  <span className="flex items-center gap-1">
                    <HiOutlineClock className="w-3.5 h-3.5" /> {restaurant.openingTime || 'N/A'} - {restaurant.closingTime || 'N/A'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {foods.length === 0 ? (
        <EmptyState
          icon={HiOutlineBuildingStorefront}
          title="No foods yet"
          description="Your restaurant has no foods listed. Contact admin to add menu items."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {foods.map((food, idx) => (
            <motion.div
              key={food._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden"
            >
              {food.image ? (
                <img src={food.image} alt={food.name} className="w-full h-36 object-cover" />
              ) : (
                <div className="w-full h-36 bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                  <HiOutlineBuildingStorefront className="w-12 h-12 text-gray-400" />
                </div>
              )}
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate">{food.name}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">{food.description}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-lg font-bold text-gray-900 dark:text-gray-100">{formatPrice(food.price)}</span>
                  <button
                    onClick={() => handleToggleAvailability(food._id)}
                    disabled={toggleLoading === food._id}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all disabled:opacity-50 ${
                      food.isAvailable
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    }`}
                  >
                    {toggleLoading === food._id ? (
                      '...'
                    ) : food.isAvailable ? (
                      <><HiOutlineCheckCircle className="w-3.5 h-3.5" /> Available</>
                    ) : (
                      <><HiOutlineXCircle className="w-3.5 h-3.5" /> Unavailable</>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={editModalOpen} onClose={() => setEditModalOpen(false)} title="Edit Restaurant Info" size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Restaurant Name</label>
            <input type="text" className="input-field" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
            <textarea className="input-field" rows={3} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cuisine</label>
            <input type="text" className="input-field" value={form.cuisine} onChange={(e) => setForm((p) => ({ ...p, cuisine: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
            <input type="text" className="input-field" value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Opening Time</label>
              <input type="time" className="input-field" value={form.openingTime} onChange={(e) => setForm((p) => ({ ...p, openingTime: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Closing Time</label>
              <input type="time" className="input-field" value={form.closingTime} onChange={(e) => setForm((p) => ({ ...p, closingTime: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Logo</label>
            <input type="file" accept="image/*" className="input-field" onChange={(e) => handleImageChange('logo', e.target.files[0])} />
            {logoPreview && <img src={logoPreview} alt="Logo preview" className="w-20 h-20 rounded-xl object-cover mt-2" />}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Banner</label>
            <input type="file" accept="image/*" className="input-field" onChange={(e) => handleImageChange('banner', e.target.files[0])} />
            {bannerPreview && <img src={bannerPreview} alt="Banner preview" className="w-full h-24 rounded-xl object-cover mt-2" />}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setEditModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>
    </motion.div>
  )
}
