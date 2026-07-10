import { useState } from 'react'
import { motion } from 'framer-motion'
import { HiOutlineTrash, HiOutlineMinus, HiOutlinePlus } from 'react-icons/hi2'
import { useDispatch } from 'react-redux'
import toast from 'react-hot-toast'
import { updateCartItem, removeCartItem } from '../redux/slices/cartSlice'
import { formatPrice } from '../utils/constants'

const DEFAULT_IMAGE = 'https://placehold.co/120x120/f97316/ffffff?text=Food'

const getImageUrl = (img) => {
  if (!img) return DEFAULT_IMAGE
  if (img.startsWith('http://') || img.startsWith('https://')) return img
  if (img.startsWith('/uploads/')) return img
  return '/uploads/' + img
}

export default function CartItem({ item }) {
  const dispatch = useDispatch()
  const [removing, setRemoving] = useState(false)
  const [updating, setUpdating] = useState(false)

  const food = item?.food || item?.foodId || {}
  const imageUrl = getImageUrl(food?.image)

  const handleQuantityChange = async (newQty) => {
    if (newQty < 1) return
    setUpdating(true)
    try {
      await dispatch(updateCartItem({ itemId: item.food?._id || item.food, quantity: newQty })).unwrap()
    } catch {
      toast.error('Failed to update quantity')
    } finally {
      setUpdating(false)
    }
  }

  const handleRemove = async () => {
    setRemoving(true)
    try {
      await dispatch(removeCartItem(item.food?._id || item.food)).unwrap()
      toast.success('Item removed')
    } catch {
      toast.error('Failed to remove item')
      setRemoving(false)
    }
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700"
    >
      <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700 shrink-0">
        <img src={imageUrl} alt={food?.name} className="w-full h-full object-cover" />
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">{food?.name}</h4>
        <p className="mt-0.5 text-sm font-bold text-orange-500">{formatPrice(food?.price || 0)}</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-700 rounded-xl p-1">
          <button
            onClick={() => handleQuantityChange(item.quantity - 1)}
            disabled={updating || item.quantity <= 1}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white dark:hover:bg-gray-600 disabled:opacity-40 transition-colors text-gray-600 dark:text-gray-300"
          >
            <HiOutlineMinus className="w-3.5 h-3.5" />
          </button>
          <span className="w-8 text-center text-sm font-semibold text-gray-900 dark:text-gray-100">
            {updating ? '...' : item.quantity}
          </span>
          <button
            onClick={() => handleQuantityChange(item.quantity + 1)}
            disabled={updating}
            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white dark:hover:bg-gray-600 disabled:opacity-40 transition-colors text-gray-600 dark:text-gray-300"
          >
            <HiOutlinePlus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="text-right min-w-[70px]">
          <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
            {formatPrice((food?.price || 0) * item.quantity)}
          </p>
        </div>

        <button
          onClick={handleRemove}
          disabled={removing}
          className="p-2 rounded-xl text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 transition-colors disabled:opacity-40"
        >
          <HiOutlineTrash className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  )
}
