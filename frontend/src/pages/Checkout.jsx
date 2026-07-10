import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { HiMapPin, HiPlus, HiCheckCircle, HiArrowLeft, HiArrowRight, HiCreditCard } from 'react-icons/hi2';
import * as cartService from '../services/cartService';
import { useSelector, useDispatch } from 'react-redux';
import { createOrder } from '../redux/slices/orderSlice';
import { resetCart } from '../redux/slices/cartSlice';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatPrice } from '../utils/constants';

const getImageUrl = (img) => {
  if (!img) return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'
  if (img.startsWith('http://') || img.startsWith('https://')) return img
  if (img.startsWith('/uploads/')) return img
  return '/uploads/' + img
}

const steps = ['Address', 'Payment', 'Review'];

export default function Checkout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [cartItems, setCartItems] = useState([]);
  const [subtotal, setSubtotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [newAddress, setNewAddress] = useState({ label: 'Home', street: '', city: '', state: '', zip: '', phone: '' });
  const [cartLoaded, setCartLoaded] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => { fetchCart(); }, []);

  const fetchCart = async () => {
    try {
      const res = await cartService.getCart();
      const cart = res.data?.data || res.data;
      const items = cart?.items || [];
      const itemTotal = items.reduce((sum, item) => sum + (item.price || item.food?.price || 0) * item.quantity, 0);
      setCartItems(items);
      setSubtotal(itemTotal);
    } catch (err) {
      console.error('Failed to fetch cart', err);
    } finally {
      setCartLoaded(true);
    }
  };

  useEffect(() => {
    if (cartLoaded && cartItems.length === 0) {
      navigate('/cart');
    }
  }, [cartLoaded, cartItems, navigate]);

  const handleAddAddress = () => {
    if (!newAddress.street || !newAddress.city || !newAddress.state || !newAddress.zip) {
      toast.error('Please fill in all address fields');
      return;
    }
    const addr = { ...newAddress, _id: Date.now().toString() };
    setSelectedAddress(addr);
    setShowAddAddress(false);
    setNewAddress({ label: 'Home', street: '', city: '', state: '', zip: '', phone: '' });
    toast.success('Address added');
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) { toast.error('Please select a delivery address'); return; }
    setLoading(true);
    try {
      const shippingAddress = {
        fullName: user?.name || '',
        street: selectedAddress.street,
        city: selectedAddress.city,
        state: selectedAddress.state,
        zip: selectedAddress.zip,
        phone: selectedAddress.phone || user?.phone || '',
      };
      const result = await dispatch(createOrder({ shippingAddress, paymentMethod })).unwrap();
      const order = result.data || result;
      dispatch(resetCart());
      toast.success('Your order has been placed successfully!');
      navigate(`/orders/${order._id}`);
    } catch (err) {
      toast.error(typeof err === 'string' ? err : (err?.message || 'Failed to place order'));
    } finally {
      setLoading(false);
    }
  };

  const selectedAddr = selectedAddress;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-8">Checkout</h1>

        <div className="flex items-center justify-center mb-10">
          {steps.map((step, i) => (
            <div key={step} className="flex items-center">
              <div className={`flex items-center gap-2 ${i <= currentStep ? 'text-orange-500' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 ${i <= currentStep ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20' : 'border-gray-300 dark:border-gray-600'}`}>
                  {i < currentStep ? <HiCheckCircle className="w-5 h-5" /> : i + 1}
                </div>
                <span className="text-sm font-semibold hidden sm:inline">{step}</span>
              </div>
              {i < steps.length - 1 && <div className={`w-12 sm:w-24 h-0.5 mx-2 ${i < currentStep ? 'bg-orange-500' : 'bg-gray-300 dark:bg-gray-600'}`} />}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {currentStep === 0 && (
                <motion.div key="address" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Delivery Address</h2>
                    {selectedAddress ? (
                      <div className="p-4 rounded-lg border-2 border-orange-500 bg-orange-50 dark:bg-orange-900/20 mb-4">
                        <div className="flex items-start gap-3">
                          <HiMapPin className="w-5 h-5 text-orange-500 mt-0.5" />
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">{selectedAddress.label}</p>
                            <p className="text-sm text-gray-600 dark:text-gray-300">{selectedAddress.street}, {selectedAddress.city}, {selectedAddress.state} {selectedAddress.zip}</p>
                            {selectedAddress.phone && <p className="text-sm text-gray-500">Phone: {selectedAddress.phone}</p>}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-500 dark:text-gray-400 mb-4">Please add a delivery address.</p>
                    )}

                    {showAddAddress ? (
                      <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                          <input type="text" placeholder="Label (Home, Work...)" value={newAddress.label} onChange={(e) => setNewAddress((p) => ({ ...p, label: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500 text-sm" />
                          <input type="text" placeholder="Phone number" value={newAddress.phone} onChange={(e) => setNewAddress((p) => ({ ...p, phone: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500 text-sm" />
                        </div>
                        <input type="text" placeholder="Street address" value={newAddress.street} onChange={(e) => setNewAddress((p) => ({ ...p, street: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500 text-sm" />
                        <div className="grid grid-cols-3 gap-3">
                          <input type="text" placeholder="City" value={newAddress.city} onChange={(e) => setNewAddress((p) => ({ ...p, city: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500 text-sm" />
                          <input type="text" placeholder="State" value={newAddress.state} onChange={(e) => setNewAddress((p) => ({ ...p, state: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500 text-sm" />
                          <input type="text" placeholder="ZIP code" value={newAddress.zip} onChange={(e) => setNewAddress((p) => ({ ...p, zip: e.target.value }))} className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-orange-500 text-sm" />
                        </div>
                        <div className="flex gap-2">
                          <button onClick={handleAddAddress} className="px-4 py-2 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition text-sm">Save</button>
                          <button onClick={() => setShowAddAddress(false)} className="px-4 py-2 text-gray-500 hover:text-gray-700 transition text-sm">Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <button onClick={() => setShowAddAddress(true)} className="flex items-center gap-2 text-orange-500 hover:text-orange-600 font-semibold text-sm">
                        <HiPlus className="w-4 h-4" /> {selectedAddress ? 'Change Address' : 'Add New Address'}
                      </button>
                    )}
                  </div>
                </motion.div>
              )}

              {currentStep === 1 && (
                <motion.div key="payment" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Payment Method</h2>
                    <div className="p-4 rounded-lg border-2 border-orange-500 bg-orange-50 dark:bg-orange-900/20 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <input type="radio" checked={true} readOnly className="accent-orange-500" />
                        <HiMapPin className="w-6 h-6 text-gray-500" />
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">Cash on Delivery</p>
                          <p className="text-sm text-gray-500">Pay when your food arrives</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div key="review" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Review Your Order</h2>
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">Delivery To</h3>
                        {selectedAddr ? (
                          <p className="text-gray-600 dark:text-gray-400 text-sm">{selectedAddr.label}: {selectedAddr.street}, {selectedAddr.city}, {selectedAddr.state} {selectedAddr.zip}</p>
                        ) : <p className="text-red-500 text-sm">No address selected</p>}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">Payment</h3>
                        <p className="text-gray-600 dark:text-gray-400 text-sm">Cash on Delivery</p>
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">Items ({cartItems.length})</h3>
                        <div className="space-y-2">
                          {cartItems.map((item) => (
                            <div key={item.food?._id} className="flex justify-between text-sm">
                              <span className="text-gray-600 dark:text-gray-400">{item.food?.name || item.name} x{item.quantity}</span>
                              <span className="text-gray-900 dark:text-white font-semibold">{formatPrice(item.price * item.quantity)}</span>
                            </div>
                          ))}
                        </div>
                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 space-y-2 text-sm">
                          <div className="flex justify-between text-gray-600 dark:text-gray-300">
                            <span>Subtotal</span>
                            <span>{formatPrice(subtotal)}</span>
                          </div>
                          <div className="flex justify-between text-gray-600 dark:text-gray-300">
                            <span>Delivery Charges</span>
                            <span>{formatPrice(50)}</span>
                          </div>
                          <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white pt-2 border-t border-gray-200 dark:border-gray-700">
                            <span>Total</span>
                            <span className="text-orange-500">{formatPrice(subtotal + 50)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex justify-between mt-6">
              <button
                onClick={() => currentStep > 0 ? setCurrentStep((p) => p - 1) : navigate('/cart')}
                className="flex items-center gap-1 px-6 py-3 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-semibold transition"
              >
                <HiArrowLeft className="w-5 h-5" />
                {currentStep === 0 ? 'Back to Cart' : 'Previous'}
              </button>
              {currentStep < steps.length - 1 ? (
                <button
                  onClick={() => {
                    if (currentStep === 0 && !selectedAddress) { toast.error('Please add a delivery address'); return; }
                    setCurrentStep((p) => p + 1);
                  }}
                  className="flex items-center gap-1 px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition"
                >
                  Next
                  <HiArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handlePlaceOrder}
                  disabled={loading}
                  className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-lg shadow-lg disabled:opacity-60 hover:shadow-xl transition"
                >
                  {loading ? (
                    <><LoadingSpinner size="sm" /> Placing Order...</>
                  ) : (
                    <><HiCreditCard className="w-5 h-5" /> Place Order</>
                  )}
                </motion.button>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm sticky top-24">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Order Summary</h2>
              <div className="space-y-3 text-sm">
                {cartItems.map((item) => (
                  <div key={item.food?._id} className="flex justify-between text-gray-600 dark:text-gray-300">
                    <span className="truncate max-w-[150px]">{item.food?.name || item.name} x{item.quantity}</span>
                    <span>{formatPrice((item.food?.price || item.price) * item.quantity)}</span>
                  </div>
                ))}
                <hr className="border-gray-200 dark:border-gray-700" />
                <div className="flex justify-between text-gray-600 dark:text-gray-300">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-gray-300">
                  <span>Delivery Charges</span>
                  <span>{formatPrice(50)}</span>
                </div>
                <hr className="border-gray-200 dark:border-gray-700" />
                <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white">
                  <span>Total</span>
                  <span className="text-orange-500">{formatPrice(subtotal + 50)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}