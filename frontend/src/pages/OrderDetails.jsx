import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { HiCheckCircle, HiXCircle, HiClock, HiTruck, HiMapPin, HiCreditCard, HiArrowLeft } from 'react-icons/hi2';
import * as orderService from '../services/orderService';
import { useSocket } from '../hooks/useSocket';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { formatPrice } from '../utils/constants';

const statusSteps = [
  { key: 'pending', label: 'Order Placed' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

const statusIcons = {
  pending: HiClock,
  accepted: HiCheckCircle,
  preparing: HiClock,
  out_for_delivery: HiTruck,
  delivered: HiCheckCircle,
  cancelled: HiXCircle,
};

export default function OrderDetails() {
  const { id } = useParams();
  const socket = useSocket();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await orderService.getOrder(id);
        setOrder(data.data || data);
      } catch {
        toast.error('Failed to load order');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  useEffect(() => {
    if (!socket?.current || !id) return;
    const handler = (updatedOrder) => {
      if (updatedOrder._id === id) {
        setOrder(updatedOrder);
        toast.success(`Order status updated: ${updatedOrder.status?.replace(/_/g, ' ')}`);
      }
    };
    socket.current.on('order_updated', handler);
    return () => socket.current.off('order_updated', handler);
  }, [socket, id]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(true);
    try {
      await orderService.cancelOrder(id);
      toast.success('Order cancelled');
      setOrder((prev) => ({ ...prev, status: 'cancelled' }));
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to cancel order');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <LoadingSkeleton className="h-8 w-1/3 mb-6" />
        <LoadingSkeleton className="h-64 rounded-xl mb-6" />
        <LoadingSkeleton className="h-32 rounded-xl" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Order not found</h2>
          <Link to="/orders" className="text-orange-500 mt-2 inline-block">View my orders</Link>
        </div>
      </div>
    );
  }

  const currentStepIndex = statusSteps.findIndex((s) => s.key === order.status);
  const cancelled = order.status === 'cancelled';

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/orders" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 mb-6">
          <HiArrowLeft className="w-4 h-4" /> Back to Orders
        </Link>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Order #{order.invoiceNumber || order._id?.slice(-8)}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{new Date(order.createdAt).toLocaleString()}</p>
          </div>
          {!cancelled && !['delivered', 'out_for_delivery', 'preparing'].includes(order.status) && (
            <button
              onClick={handleCancel}
              disabled={cancelling}
              className="px-4 py-2 text-sm font-semibold text-red-500 border border-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-60 transition"
            >
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
        </div>

        {/* Status Timeline */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm mb-6">
          {cancelled ? (
            <div className="flex items-center gap-3">
              <HiXCircle className="w-6 h-6 text-red-500" />
              <span className="font-semibold text-red-500">Order Cancelled</span>
              {order.cancellationReason && <span className="text-sm text-gray-500">({order.cancellationReason})</span>}
            </div>
          ) : (
            <div className="relative">
              <div className="flex items-center justify-between mb-2">
                {statusSteps.map((step, i) => {
                  const StepIcon = statusIcons[step.key];
                  const completed = i <= currentStepIndex;
                  return (
                    <div key={step.key} className="flex flex-col items-center relative z-10">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${completed ? 'bg-orange-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'}`}>
                        <StepIcon className="w-5 h-5" />
                      </div>
                      <span className={`text-xs mt-1 font-medium ${completed ? 'text-orange-500' : 'text-gray-400'}`}>{step.label}</span>
                    </div>
                  );
                })}
              </div>
              <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200 dark:bg-gray-700 -z-0">
                <div className="h-full bg-orange-500 transition-all" style={{ width: `${(currentStepIndex / (statusSteps.length - 1)) * 100}%` }} />
              </div>
            </div>
          )}
          <p className="text-sm text-gray-500 mt-4">Updated: {new Date(order.updatedAt).toLocaleString()}</p>
          {order.notes && <p className="text-sm text-gray-500 mt-2">Note: {order.notes}</p>}
        </div>

        {/* Order Items */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Order Items</h2>
          <div className="space-y-3">
            {order.orderItems?.map((item) => (
              <div key={item.food?._id || Math.random()} className="flex items-center gap-3">
                <img src={item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'} alt="" className="w-14 h-14 rounded-lg object-cover" />
                <div className="flex-1">
                  <p className="font-semibold text-gray-900 dark:text-white">{item.name}</p>
                  <p className="text-sm text-gray-500">Qty: {item.quantity} x {formatPrice(item.price)}</p>
                </div>
                <span className="font-bold text-gray-900 dark:text-white">{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery Address & Payment */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <HiMapPin className="w-5 h-5 text-orange-500" />
              <h3 className="font-semibold text-gray-900 dark:text-white">Delivery Address</h3>
            </div>
            {order.shippingAddress ? (
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-300">{order.shippingAddress.street}</p>
                <p className="text-sm text-gray-600 dark:text-gray-300">{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}</p>
                <p className="text-sm text-gray-600 dark:text-gray-300">Phone: {order.shippingAddress.phone}</p>
              </div>
            ) : (
              <p className="text-sm text-gray-400">No address provided</p>
            )}
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <HiCreditCard className="w-5 h-5 text-orange-500" />
              <h3 className="font-semibold text-gray-900 dark:text-white">Payment</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 capitalize">{order.paymentMethod?.replace(/_/g, ' ') || 'Cash on Delivery'}</p>
            <p className={`text-sm font-semibold mt-1 ${order.paymentStatus === 'paid' ? 'text-green-500' : 'text-yellow-500'}`}>
              {order.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
            </p>
          </div>
        </div>

        {/* Total */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Order Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600 dark:text-gray-300">
              <span>Subtotal</span>
              <span>{formatPrice(order.itemsPrice)}</span>
            </div>
            <div className="flex justify-between text-gray-600 dark:text-gray-300">
              <span>Delivery Fee</span>
              <span>{formatPrice(order.deliveryFee)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>-{formatPrice(order.discountAmount)}</span>
              </div>
            )}
            <hr className="border-gray-200 dark:border-gray-700" />
            <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white">
              <span>Total</span>
              <span className="text-orange-500">{formatPrice(order.totalPrice)}</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}