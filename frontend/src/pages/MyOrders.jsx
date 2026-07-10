import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { HiClipboardDocumentList, HiChevronRight, HiTruck, HiCheckCircle, HiXCircle, HiClock } from 'react-icons/hi2';
import { fetchMyOrders } from '../redux/slices/orderSlice';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { formatPrice } from '../utils/constants';

const getImageUrl = (img) => {
  if (!img) return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'
  if (img.startsWith('http://') || img.startsWith('https://')) return img
  if (img.startsWith('/uploads/')) return img
  return '/uploads/' + img
}

const tabs = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

const statusConfig = {
  pending: { icon: HiClock, color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
  accepted: { icon: HiCheckCircle, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
  preparing: { icon: HiClock, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20' },
  out_for_delivery: { icon: HiTruck, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
  delivered: { icon: HiCheckCircle, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
  cancelled: { icon: HiXCircle, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' },
};

export default function MyOrders() {
  const dispatch = useDispatch();
  const { orders, loading, totalPages } = useSelector((state) => state.order);
  const [activeTab, setActiveTab] = useState('all');
  const [page, setPage] = useState(1);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const params = { page, limit: 10 };
    if (activeTab !== 'all') params.status = activeTab;
    dispatch(fetchMyOrders(params)).finally(() => setInitialLoading(false));
  }, [dispatch, activeTab, page]);

  if (initialLoading && loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <LoadingSkeleton className="h-10 w-1/4 mb-6" />
        {[1, 2, 3].map((i) => <LoadingSkeleton key={i} className="h-32 rounded-xl mb-4" />)}
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-6">My Orders</h1>

        <div className="flex gap-1 mb-6 bg-white dark:bg-gray-800 rounded-xl p-1 shadow-sm overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key); setPage(1); }}
              className={`whitespace-nowrap px-3 py-2.5 text-sm font-semibold rounded-lg transition ${activeTab === tab.key ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {orders.length === 0 && !loading ? (
          <div className="text-center py-16">
            <HiClipboardDocumentList className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No orders found</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">You haven't placed any orders yet</p>
            <Link to="/" className="inline-flex px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-lg shadow-lg">
              Browse Foods
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const status = statusConfig[order.status] || statusConfig.pending;
              const StatusIcon = status.icon;
              return (
                <Link key={order._id} to={`/orders/${order._id}`}>
                  <motion.div
                    whileHover={{ scale: 1.01 }}
                    className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm hover:shadow-md transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-lg ${status.bg}`}>
                          <StatusIcon className={`w-5 h-5 ${status.color}`} />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white capitalize">{order.status?.replace(/_/g, ' ')}</p>
                          <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-orange-500">{formatPrice(order.totalPrice)}</span>
                        <HiChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-wrap">
                      {(order.orderItems || []).slice(0, 3).map((item) => (
                        <div key={item.food?._id || Math.random()} className="flex items-center gap-2">
                          <img
                            src={getImageUrl(item.image)}
                            alt={item.name}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                          <div className="text-sm">
                            <p className="font-medium text-gray-900 dark:text-white truncate max-w-[120px]">{item.name}</p>
                            <p className="text-xs text-gray-500">x{item.quantity} @ {formatPrice(item.price)}</p>
                          </div>
                        </div>
                      ))}
                      {(order.orderItems || []).length > 3 && (
                        <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-sm font-semibold text-gray-500">
                          +{order.orderItems.length - 3}
                        </div>
                      )}
                    </div>

                    <div className="mt-2 text-xs text-gray-400">
                      #{order.invoiceNumber || order._id?.slice(-8)} &middot; {order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod}
                    </div>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-semibold disabled:opacity-40"
            >
              Previous
            </button>
            {Array.from({ length: Math.min(totalPages, 10) }).map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold ${page === i + 1 ? 'bg-orange-500 text-white' : 'border border-gray-300 dark:border-gray-600'}`}
              >
                {i + 1}
              </button>
            ))}
            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
