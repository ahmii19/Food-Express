import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { HiTrash, HiMinus, HiPlus, HiShoppingCart, HiArrowLeft, HiTag, HiCreditCard, HiXCircle } from 'react-icons/hi2';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCart, updateCartItem, removeCartItem, clearCart as clearCartThunk } from '../redux/slices/cartSlice';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { formatPrice } from '../utils/constants';

const getImageUrl = (img) => {
  if (!img) return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'
  if (img.startsWith('http://') || img.startsWith('https://')) return img
  if (img.startsWith('/uploads/')) return img
  return '/uploads/' + img
}

export default function Cart() {
  const dispatch = useDispatch();
  const { cart } = useSelector((state) => state.cart);
  const [coupon, setCoupon] = useState(null);
  const [couponInput, setCouponInput] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const cartItems = cart?.items || [];
  const subtotal = cart?.totalPrice || 0;
  const deliveryFee = 0;
  const discount = coupon ? subtotal * (coupon.discount / 100) : 0;
  const total = subtotal + deliveryFee - discount;

  useEffect(() => {
    dispatch(fetchCart()).finally(() => setInitialLoading(false));
  }, [dispatch]);

  const updateQuantity = async (foodId, qty) => {
    try {
      const item = cartItems.find((i) => i.food?._id === foodId);
      if (item) {
        await dispatch(updateCartItem({ itemId: item.food?._id || item.food, quantity: qty })).unwrap();
      }
    } catch (err) {
      console.error('Failed to update quantity', err);
    }
  };

  const removeItem = async (foodId) => {
    try {
      const item = cartItems.find((i) => i.food?._id === foodId);
      if (item) {
        await dispatch(removeCartItem(item.food?._id || item.food)).unwrap();
        toast.success('Item removed');
      }
    } catch (err) {
      console.error('Failed to remove item', err);
    }
  };

  const applyCoupon = async (code) => {
    setCoupon({ code, discount: 10 });
  };

  const removeCoupon = async () => {
    setCoupon(null);
  };

  const clearCart = async () => {
    try {
      await dispatch(clearCartThunk()).unwrap();
    } catch (err) {
      console.error('Failed to clear cart', err);
    }
  };

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    try {
      await applyCoupon(couponInput);
      toast.success('Coupon applied!');
      setCouponInput('');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Invalid coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = async () => {
    try {
      await removeCoupon();
      toast.success('Coupon removed');
    } catch {
      toast.error('Failed to remove coupon');
    }
  };

  if (initialLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <LoadingSkeleton className="h-8 w-1/3 mb-6" />
        {[1, 2, 3].map((i) => <LoadingSkeleton key={i} className="h-24 rounded-xl mb-4" />)}
      </div>
    );
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <HiShoppingCart className="w-20 h-20 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Your cart is empty</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Looks like you haven't added anything yet</p>
          <Link to="/" className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition">
            <HiArrowLeft className="w-5 h-5" />
            Browse Foods
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Your Cart</h1>
          <button onClick={clearCart} className="text-sm text-red-500 hover:text-red-600 flex items-center gap-1">
            <HiXCircle className="w-4 h-4" /> Clear All
          </button>
        </div>

        <div className="space-y-4 mb-8">
          {cartItems.map((item) => (
            <div key={item._id || item.food?._id} className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm flex items-center gap-4">
              <img
                src={getImageUrl(item.food?.image)}
                alt={item.food?.name}
                className="w-20 h-20 rounded-xl object-cover"
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 dark:text-white truncate">{item.food?.name}</h3>
                <p className="text-orange-500 font-bold mt-1">{formatPrice(item.price)}</p>
                {item.food?.discount > 0 && item.food?.price !== item.price && (
                  <p className="text-xs text-gray-400 line-through">{formatPrice(item.food.price)}</p>
                )}
              </div>
              <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
                <button
                  onClick={() => updateQuantity(item.food._id, Math.max(1, item.quantity - 1))}
                  className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                >
                  <HiMinus className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                </button>
                <span className="px-4 py-2 font-semibold text-gray-900 dark:text-white min-w-[2.5rem] text-center">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.food._id, item.quantity + 1)}
                  className="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                >
                  <HiPlus className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                </button>
              </div>
              <button
                onClick={() => { removeItem(item.food._id); }}
                className="p-2 text-gray-400 hover:text-red-500 transition"
              >
                <HiTrash className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>

        {/* Coupon */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm mb-6">
          {coupon ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HiTag className="w-5 h-5 text-green-500" />
                <span className="font-semibold text-green-600 dark:text-green-400">{coupon.code}</span>
                <span className="text-sm text-gray-500">({coupon.discount}% off)</span>
              </div>
              <button onClick={handleRemoveCoupon} className="text-red-500 hover:text-red-600 text-sm">Remove</button>
            </div>
          ) : (
            <div className="flex gap-2">
              <div className="relative flex-1">
                <HiTag className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter coupon code"
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <button
                onClick={handleApplyCoupon}
                disabled={couponLoading}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-lg disabled:opacity-60 transition"
              >
                {couponLoading ? '...' : 'Apply'}
              </button>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm mb-8">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Order Summary</h2>
          <div className="space-y-3">
            <div className="flex justify-between text-gray-600 dark:text-gray-300">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600 dark:text-gray-300">
              <span>Delivery Fee</span>
              <span>{formatPrice(deliveryFee)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-{formatPrice(discount)}</span>
              </div>
            )}
            <hr className="border-gray-200 dark:border-gray-700" />
            <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white">
              <span>Total</span>
              <span className="text-orange-500">{formatPrice(total)}</span>
            </div>
          </div>

          <Link to="/checkout">
            <motion.button
              whileTap={{ scale: 0.98 }}
              className="w-full mt-6 py-3 px-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-lg shadow-lg flex items-center justify-center gap-2 hover:shadow-xl transition"
            >
              <HiCreditCard className="w-5 h-5" />
              Proceed to Checkout
            </motion.button>
          </Link>
        </div>

        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400">
            <HiArrowLeft className="w-4 h-4" /> Continue Shopping
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
