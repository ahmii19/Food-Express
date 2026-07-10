import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { HiOutlinePlus, HiOutlinePencilSquare, HiOutlineTrash, HiOutlinePhoto, HiOutlineMagnifyingGlass } from 'react-icons/hi2'
import { getFoods, createFood, updateFood, deleteFood } from '../../services/foodService'
import { getCategories } from '../../services/categoryService'
import { formatPrice } from '../../utils/constants'
import Pagination from '../../components/Pagination'
import Modal from '../../components/Modal'
import { TableSkeleton } from '../../components/LoadingSkeleton'

const ITEMS_PER_PAGE = 10

export default function AdminFoods() {
  const [foods, setFoods] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [categories, setCategories] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editFood, setEditFood] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState({
    name: '', description: '', price: '', discount: '', category: '',
    preparationTime: '', calories: '', isPopular: false, isRecommended: false, image: null,
  })
  const [preview, setPreview] = useState('')

  const fetchFoods = useCallback(async () => {
    try {
      setLoading(true)
      const params = { page, limit: ITEMS_PER_PAGE }
      if (search) params.search = search
      const res = await getFoods(params)
      const body = res.data
      const items = Array.isArray(body.data) ? body.data : []
      setFoods(items)
      setTotalPages(body.pagination?.totalPages || body.pagination?.pages || 1)
      setTotal(body.pagination?.total || 0)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load foods')
    } finally {
      setLoading(false)
    }
  }, [page, search])

  useEffect(() => {
    fetchFoods()
  }, [fetchFoods])

  useEffect(() => {
    getCategories()
      .then((res) => {
        const body = res.data
        const cats = Array.isArray(body.data) ? body.data : []
        setCategories(cats)
      })
      .catch(() => {})
  }, [])

  const openAddModal = () => {
    setEditFood(null)
    setForm({ name: '', description: '', price: '', discount: '', category: '', preparationTime: '', calories: '', isPopular: false, isRecommended: false, image: null })
    setPreview('')
    setModalOpen(true)
  }

  const openEditModal = (food) => {
    setEditFood(food)
    setForm({
      name: food.name || '', description: food.description || '', price: food.price || '',
      discount: food.discount || '', category: food.category?._id || food.category || '',
      preparationTime: food.preparationTime || '', calories: food.calories || '',
      isPopular: food.isPopular || false, isRecommended: food.isRecommended || false, image: null,
    })
    setPreview(food.image || '')
    setModalOpen(true)
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setForm((prev) => ({ ...prev, image: file }))
      setPreview(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setSubmitting(true)
      const formData = new FormData()
      Object.entries(form).forEach(([key, value]) => {
        if (key === 'image' && value) formData.append('image', value)
        else if (key !== 'image') formData.append(key, value)
      })
      if (editFood) {
        await updateFood(editFood._id, formData)
        toast.success('Food updated successfully')
      } else {
        await createFood(formData)
        toast.success('Food created successfully')
      }
      setModalOpen(false)
      fetchFoods()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteConfirm) return
    try {
      await deleteFood(deleteConfirm._id)
      toast.success('Food deleted successfully')
      setDeleteConfirm(null)
      fetchFoods()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete food')
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">Foods</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{total} items</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              placeholder="Search foods..." className="w-full sm:w-56 pl-9 pr-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
          <button onClick={openAddModal} className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-sm font-semibold rounded-lg hover:from-orange-600 hover:to-amber-600 transition-all shadow-sm">
            <HiOutlinePlus className="w-4 h-4" /> Add Food
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        {loading ? (
          <TableSkeleton rows={ITEMS_PER_PAGE} cols={6} />
        ) : foods.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500 dark:text-gray-400">No foods found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Image</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Name</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Category</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Price</th>
                  <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Popular</th>
                  <th className="text-right py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {foods.map((food) => (
                  <tr key={food._id} className="border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="py-3 px-4">
                      <img src={food.image || 'https://placehold.co/40x40/f97316/ffffff?text=Food'} alt="" className="w-10 h-10 rounded-lg object-cover" />
                    </td>
                    <td className="py-3 px-4 font-medium text-gray-900 dark:text-gray-100">{food.name}</td>
                    <td className="py-3 px-4 text-gray-500 dark:text-gray-400">{food.category?.name || 'N/A'}</td>
                    <td className="py-3 px-4 text-gray-900 dark:text-gray-100 font-medium">{formatPrice(food.price)}</td>
                    <td className="py-3 px-4">
                      {food.isPopular ? <span className="text-green-500 text-xs font-semibold">Popular</span> : <span className="text-gray-400 text-xs">-</span>}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button onClick={() => openEditModal(food)} className="p-1.5 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                        <HiOutlinePencilSquare className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDeleteConfirm(food)} className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors ml-1">
                        <HiOutlineTrash className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {totalPages > 1 && (
          <div className="p-4 border-t border-gray-100 dark:border-gray-700">
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editFood ? 'Edit Food' : 'Add Food'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
              <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none text-sm" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
              <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price</label>
              <input type="number" required min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Discount %</label>
              <input type="number" min="0" max="100" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
              <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none text-sm">
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Prep Time (min)</label>
              <input type="number" min="0" value={form.preparationTime} onChange={(e) => setForm({ ...form, preparationTime: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Image</label>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 text-sm text-gray-600 dark:text-gray-400">
                <HiOutlinePhoto className="w-4 h-4" /> Choose File
                <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
              </label>
              {preview && <img src={preview} alt="" className="w-10 h-10 rounded-lg object-cover" />}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isPopular} onChange={(e) => setForm({ ...form, isPopular: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-orange-500 focus:ring-orange-500" />
              <span className="text-sm text-gray-700 dark:text-gray-300">Popular</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isRecommended} onChange={(e) => setForm({ ...form, isRecommended: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-orange-500 focus:ring-orange-500" />
              <span className="text-sm text-gray-700 dark:text-gray-300">Recommended</span>
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">Cancel</button>
            <button type="submit" disabled={submitting} className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-orange-500 to-amber-500 rounded-lg hover:from-orange-600 hover:to-amber-600 disabled:opacity-50 transition-all">
              {submitting ? 'Saving...' : editFood ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Food">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">Are you sure you want to delete "{deleteConfirm?.name}"? This cannot be undone.</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">Cancel</button>
          <button onClick={handleDelete} className="px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 transition-colors">Delete</button>
        </div>
      </Modal>
    </motion.div>
  )
}