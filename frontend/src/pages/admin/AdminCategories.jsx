import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { HiOutlinePlus, HiOutlinePencilSquare, HiOutlineTrash, HiOutlinePhoto } from 'react-icons/hi2'
import { getCategories, createCategory, updateCategory, deleteCategory } from '../../services/categoryService'
import Modal from '../../components/Modal'
import { StatsCardSkeleton } from '../../components/LoadingSkeleton'

export default function AdminCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editCat, setEditCat] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', image: null })
  const [preview, setPreview] = useState('')

  const fetchCategories = async () => {
    try {
      setLoading(true)
      const res = await getCategories()
      const body = res.data
      setCategories(Array.isArray(body.data) ? body.data : [])
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load categories')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchCategories() }, [])

  const openAddModal = () => {
    setEditCat(null)
    setForm({ name: '', description: '', image: null })
    setPreview('')
    setModalOpen(true)
  }

  const openEditModal = (cat) => {
    setEditCat(cat)
    setForm({ name: cat.name || '', description: cat.description || '', image: null })
    setPreview(cat.image?.url || '')
    setModalOpen(true)
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setForm((p) => ({ ...p, image: file }))
      setPreview(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setSubmitting(true)
      if (editCat) {
        await updateCategory(editCat._id, form.image instanceof File ? (() => {
          const fd = new FormData()
          fd.append('name', form.name)
          fd.append('description', form.description)
          if (form.image) fd.append('image', form.image)
          return fd
        })() : form)
        toast.success('Category updated successfully')
      } else {
        const fd = new FormData()
        fd.append('name', form.name)
        fd.append('description', form.description)
        if (form.image) fd.append('image', form.image)
        await createCategory(fd)
        toast.success('Category created successfully')
      }
      setModalOpen(false)
      fetchCategories()
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to ${editCat ? 'update' : 'create'} category`)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteCategory(id)
      toast.success('Category deleted successfully')
      setDeleteConfirm(null)
      fetchCategories()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete category')
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">Categories</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{categories.length} categories</p>
        </div>
        <button onClick={openAddModal} className="flex items-center gap-2 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-medium transition-colors">
          <HiOutlinePlus className="w-5 h-5" />
          Add Category
        </button>
      </div>

      {loading ? (
        <StatsCardSkeleton count={6} />
      ) : categories.length === 0 ? (
        <div className="text-center py-16 text-gray-400 dark:text-gray-500">
          <HiOutlinePhoto className="w-16 h-16 mx-auto mb-4 opacity-40" />
          <p className="text-lg font-medium">No categories yet</p>
          <p className="text-sm mt-1">Create your first category to organize foods</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <motion.div
              key={cat._id}
              whileHover={{ y: -2 }}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden group"
            >
              <div className="aspect-[16/9] bg-gray-100 dark:bg-gray-700 relative overflow-hidden">
                <img
                  src={cat.image?.url || 'https://placehold.co/400x225/f97316/white?text=' + cat.name?.charAt(0)}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                  <h3 className="text-white font-semibold text-lg drop-shadow-lg">{cat.name}</h3>
                  <span className="bg-white/90 dark:bg-gray-800/90 text-gray-900 dark:text-gray-100 text-xs font-medium px-2 py-1 rounded-lg">
                    {cat.foodCount ?? 0} foods
                  </span>
                </div>
              </div>
              <div className="p-3 flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate flex-1">{cat.description || 'No description'}</p>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => openEditModal(cat)} className="p-1.5 rounded-lg text-gray-400 hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors">
                    <HiOutlinePencilSquare className="w-4 h-4" />
                  </button>
                  <button onClick={() => setDeleteConfirm(cat)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                    <HiOutlineTrash className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editCat ? 'Edit Category' : 'Add Category'} size="lg"
        actions={
          <>
            <button onClick={() => setModalOpen(false)} className="px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">Cancel</button>
            <button onClick={handleSubmit} disabled={submitting} className="px-4 py-2.5 text-sm font-medium bg-orange-500 hover:bg-orange-600 disabled:bg-orange-400 text-white rounded-lg transition-colors">
              {submitting ? 'Saving...' : editCat ? 'Update' : 'Create'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
            <input type="text" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-orange-400 focus:border-transparent outline-none text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
            <textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} rows={3} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-orange-400 focus:border-transparent outline-none text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Image</label>
            <input type="file" accept="image/*" onChange={handleImageChange} className="w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-orange-50 dark:file:bg-orange-900/20 file:text-orange-600 dark:file:text-orange-400 hover:file:bg-orange-100 dark:hover:file:bg-orange-900/30" />
            {preview && <img src={preview} alt="preview" className="mt-2 w-24 h-24 rounded-lg object-cover" />}
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Category" size="sm"
        actions={
          <>
            <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">Cancel</button>
            <button onClick={() => handleDelete(deleteConfirm._id)} className="px-4 py-2.5 text-sm font-medium bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors">Delete</button>
          </>
        }
      >
        <p className="text-gray-600 dark:text-gray-400">Are you sure you want to delete <strong className="text-gray-900 dark:text-gray-100">{deleteConfirm?.name}</strong>? This action cannot be undone.</p>
      </Modal>
    </motion.div>
  )
}