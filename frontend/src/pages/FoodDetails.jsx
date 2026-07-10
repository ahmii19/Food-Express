import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useDispatch } from 'react-redux';
import { HiMinus, HiPlus, HiShoppingCart, HiClock, HiFire, HiArrowLeft } from 'react-icons/hi2';
import * as foodService from '../services/foodService';
import { addToCart } from '../redux/slices/cartSlice';
import LoadingSkeleton from '../components/LoadingSkeleton';
import FoodCard from '../components/FoodCard';
import { formatPrice } from '../utils/constants';

export default function FoodDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();

  const [food, setFood] = useState(null);
  const [relatedFoods, setRelatedFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  const getImageUrl = (img) => {
    if (!img) return 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c'
    if (img.startsWith('http://') || img.startsWith('https://')) return img
    if (img.startsWith('/uploads/')) return img
    return '/uploads/' + img
  }

  useEffect(() => {
    const fetchFood = async () => {
      setLoading(true);
      try {
        const res = await foodService.getFood(id);
        const body = res.data;
        const foodData = body.data || body.food || body;
        if (!foodData || !foodData._id) {
          setFood(null);
          return;
        }
        setFood(foodData);
        if (foodData.category) {
          const { data: allFoods } = await foodService.getFoods({ category: foodData.category?._id || foodData.category });
          const foodsList = Array.isArray(allFoods.data) ? allFoods.data : [];
          setRelatedFoods(foodsList.filter((f) => f._id !== id).slice(0, 4));
        }
      } catch (err) {
        if (err.response?.status === 404) {
          setFood(null);
        } else {
          toast.error('Failed to load food details');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchFood();
  }, [id]);

  const handleAddToCart = async () => {
    try {
      await dispatch(addToCart({ foodId: food._id, quantity })).unwrap();
      toast.success(`${food.name} added to cart!`);
    } catch (err) {
      toast.error(err || 'Failed to add to cart');
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <LoadingSkeleton className="h-96 rounded-2xl mb-8" />
        <LoadingSkeleton className="h-8 w-2/3 mb-4" />
        <LoadingSkeleton className="h-4 w-1/3 mb-6" />
        <LoadingSkeleton className="h-24 mb-6" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <LoadingSkeleton key={i} className="h-48 rounded-xl" />)}
        </div>
      </div>
    );
  }

  if (!food) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Food not found</h2>
          <Link to="/" className="text-orange-500 mt-2 inline-block">Go back home</Link>
        </div>
      </div>
    );
  }

  const finalPrice = food.discount > 0
    ? food.price - (food.price * food.discount) / 100
    : food.price;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 mb-6">
          <HiArrowLeft className="w-4 h-4" /> Back to home
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="relative rounded-2xl overflow-hidden shadow-lg">
            <img
              src={getImageUrl(food.image)}
              alt={food.name}
              className="w-full h-[400px] object-cover"
            />
            {food.discount > 0 && (
              <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                -{food.discount}%
              </div>
            )}
          </div>

          <div>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{food.name}</h1>
                {food.category?.name && (
                  <p className="text-orange-500 text-sm mt-1">{food.category.name}</p>
                )}
              </div>
            </div>

            <p className="text-gray-600 dark:text-gray-300 mb-6">{food.description}</p>

            <div className="flex items-center gap-4 mb-6">
              <span className="text-3xl font-bold text-orange-500">{formatPrice(finalPrice)}</span>
              {food.discount > 0 && (
                <span className="text-lg text-gray-400 line-through">{formatPrice(food.price)}</span>
              )}
            </div>

            <div className="flex flex-wrap gap-4 mb-6">
              {food.calories && (
                <div className="flex items-center gap-2 bg-white dark:bg-gray-800 px-4 py-2 rounded-lg shadow-sm">
                  <HiFire className="w-5 h-5 text-red-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">{food.calories} cal</span>
                </div>
              )}
              {food.preparationTime && (
                <div className="flex items-center gap-2 bg-white dark:bg-gray-800 px-4 py-2 rounded-lg shadow-sm">
                  <HiClock className="w-5 h-5 text-blue-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">{food.preparationTime} min</span>
                </div>
              )}
            </div>

            {food.ingredients?.length > 0 && (
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Ingredients</h3>
                <div className="flex flex-wrap gap-2">
                  {food.ingredients.map((ing, i) => (
                    <span key={i} className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-sm text-gray-600 dark:text-gray-300">
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-4 mb-8">
              <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                >
                  <HiMinus className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                </button>
                <span className="px-6 py-3 font-semibold text-gray-900 dark:text-white min-w-[3rem] text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                >
                  <HiPlus className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                </button>
              </div>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleAddToCart}
                className="flex-1 py-3 px-6 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-lg shadow-lg flex items-center justify-center gap-2 hover:shadow-xl transition"
              >
                <HiShoppingCart className="w-5 h-5" />
                Add to Cart
              </motion.button>
            </div>
          </div>
        </div>

        {/* Related Foods */}
        {Array.isArray(relatedFoods) && relatedFoods.length > 0 && (
          <div className="mt-12 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">You Might Also Like</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {relatedFoods.map((f) => (
                <FoodCard key={f._id} food={f} />
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}