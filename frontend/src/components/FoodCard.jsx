import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { HiOutlineHeart, HiHeart, HiOutlineShoppingCart, HiOutlineClock, HiOutlineCheck } from 'react-icons/hi2'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { addToCart } from '../redux/slices/cartSlice'
import { formatPrice } from '../utils/constants'

const DEFAULT_IMAGE = 'https://placehold.co/400x300/f97316/ffffff?text=Food'

const getImageUrl = (img) => {
  if (!img) return DEFAULT_IMAGE
  if (img.startsWith('http://') || img.startsWith('https://')) return img
  if (img.startsWith('/uploads/')) return img
  return '/uploads/' + img
}

export default function FoodCard({ food }) {
  const dispatch = useDispatch()
  const { isAuthenticated } = useSelector((state) => state.auth)
  const [imgLoaded, setImgLoaded] = useState(false)
  const [imgError, setImgError] = useState(false)
  const [adding, setAdding] = useState(false)
  const [added, setAdded] = useState(false)

  const imageUrl = getImageUrl(food?.image)
  const actualPrice = food?.discount > 0 ? food.price - (food.price * food.discount) / 100 : food?.price
  const hasDiscount = food?.discount > 0

  const handleAddToCart = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart')
      return
    }
    setAdding(true)
    try {
      await dispatch(addToCart({ foodId: food._id, quantity: 1 })).unwrap()
      setAdded(true)
      toast.success('Added to cart')
      setTimeout(() => setAdded(false), 1500)
    } catch (err) {
      toast.error(err || 'Failed to add to cart')
    } finally {
      setAdding(false)
    }
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <Link
        to={`/food/${food?._id}`}
        className="group block bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 dark:border-gray-700"
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-700">
          {!imgLoaded && !imgError && (
            <div className="absolute inset-0 skeleton" />
          )}
          <img
            src={imgError ? DEFAULT_IMAGE : imageUrl}
            alt={food?.name}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
          />

          {hasDiscount && (
            <span className="absolute top-3 left-3 px-2.5 py-1 bg-gradient-to-r from-red-500 to-rose-600 text-white text-xs font-bold rounded-lg shadow-sm">
              -{food.discount}% OFF
            </span>
          )}

          {food?.preparationTime && (
            <div className="absolute bottom-3 left-3 px-2.5 py-1.5 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm rounded-lg text-xs font-medium text-gray-700 dark:text-gray-200 flex items-center gap-1.5 shadow-sm">
              <HiOutlineClock className="w-3.5 h-3.5 text-orange-500" />
              {food.preparationTime} min
            </div>
          )}
        </div>

        <div className="p-3.5">
          <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 line-clamp-1 group-hover:text-orange-500 transition-colors">
            {food?.name}
          </h3>

          {food?.description && (
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400 line-clamp-1 leading-relaxed">
              {food.description}
            </p>
          )}

          {food?.restaurant?.name && (
            <p className="mt-1.5 text-[11px] text-gray-400 dark:text-gray-500 truncate flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400 inline-block" />
              {food.restaurant.name}
            </p>
          )}

          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-baseline gap-1.5">
              <span className="text-base font-bold text-orange-500">
                {formatPrice(actualPrice)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-gray-400 line-through">
                  {formatPrice(food.price)}
                </span>
              )}
            </div>
            <button
              onClick={handleAddToCart}
              disabled={adding || added}
              className={`flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-xl transition-all shadow-sm ${
                added
                  ? 'bg-green-500 hover:bg-green-600 text-white shadow-green-500/20'
                  : 'bg-orange-500 hover:bg-orange-600 text-white shadow-orange-500/20'
              } disabled:cursor-not-allowed`}
            >
              {added ? (
                <HiOutlineCheck className="w-3.5 h-3.5" />
              ) : (
                <HiOutlineShoppingCart className="w-3.5 h-3.5" />
              )}
              {adding ? '...' : added ? 'Added' : 'Add'}
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}