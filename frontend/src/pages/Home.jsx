import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { HiMagnifyingGlass, HiOutlineShoppingBag, HiOutlineMapPin, HiChevronRight } from 'react-icons/hi2';
import { useSelector } from 'react-redux';
import { useSearchParams, Link } from 'react-router-dom';
import FoodCard from '../components/FoodCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import * as foodService from '../services/foodService';

const CATEGORIES = [
  { id: 'pizza', name: 'Pizza', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400&h=400&fit=crop' },
  { id: 'burger', name: 'Burger', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=400&fit=crop' },
  { id: 'biryani', name: 'Biryani', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=400&fit=crop' },
  { id: 'bbq', name: 'BBQ', image: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400&h=400&fit=crop' },
  { id: 'chinese', name: 'Chinese', image: 'https://images.unsplash.com/photo-1548943487-a2e4e43b4853?w=400&h=400&fit=crop' },
  { id: 'fast-food', name: 'Fast Food', image: 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?w=400&h=400&fit=crop' },
  { id: 'sandwich', name: 'Sandwich', image: 'https://images.unsplash.com/photo-1553909489-cd47e0907980?w=400&h=400&fit=crop' },
  { id: 'shawarma', name: 'Shawarma', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=400&fit=crop' },
  { id: 'desserts', name: 'Desserts', image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=400&h=400&fit=crop' },
  { id: 'drinks', name: 'Drinks', image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&h=400&fit=crop' },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

const itemAnim = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function Home() {
  const [searchParams] = useSearchParams();
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);
  const [location, setLocation] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const foodsRes = await foodService.getFoods({ page: 1, limit: 50 });
      const foodsData = Array.isArray(foodsRes.data?.data) ? foodsRes.data.data : [];
      setFoods(foodsData);
    } catch (err) {
      console.error('Failed to fetch data', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    const q = searchParams.get('search')
    if (q && Array.isArray(foods) && foods.length > 0) {
      setSearchQuery(q)
      const results = foods.filter(f => {
        const name = (f.name || '').toLowerCase();
        const cat = (f.category?.name || '').toLowerCase();
        return name.includes(q.toLowerCase()) || cat.includes(q.toLowerCase());
      });
      setSearchResults(results);
    }
  }, [searchParams, foods]);

  useEffect(() => {
    window.__onNewFood = (food) => {
      setFoods(prev => [food, ...prev]);
    };
    return () => { window.__onNewFood = null; };
  }, []);

  const filteredByCategory = activeCategory && Array.isArray(foods)
    ? foods.filter(f => {
        const catName = (f.category?.name || '').toLowerCase();
        return catName === activeCategory || catName === activeCategory.replace('-', ' ');
      })
    : [];

  const newlyAdded = Array.isArray(foods) ? foods.slice(0, 8) : [];

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setActiveCategory(null);
    try {
      const q = searchQuery.trim().toLowerCase();
      const results = Array.isArray(foods) ? foods.filter(f => {
        const name = (f.name || '').toLowerCase();
        const cat = (f.category?.name || '').toLowerCase();
        const desc = (f.description || '').toLowerCase();
        return name.includes(q) || cat.includes(q) || desc.includes(q);
      }) : [];
      setSearchResults(results);
    } finally {
      setSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults(null);
  };

  const handleCategoryClick = (catId) => {
    setSearchResults(null);
    setSearchQuery('');
    setActiveCategory(prev => prev === catId ? null : catId);
  };

  const displayFoods = searchResults !== null ? searchResults : filteredByCategory;

  const showNewlyAdded = !searchResults && !activeCategory;

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-500 via-orange-600 to-red-700">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1920&q=80')] bg-cover bg-center opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500/90 via-orange-600/85 to-red-700/90" />
        </div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-yellow-400/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 md:pt-28 md:pb-32 lg:pt-36 lg:pb-40">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="text-center max-w-3xl mx-auto"
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="inline-block px-4 py-1.5 bg-white/15 backdrop-blur-sm rounded-full text-white/90 text-sm font-medium mb-6"
            >
              Free delivery on orders above Rs. 30
            </motion.span>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white leading-tight tracking-tight"
            >
              Good food.{' '}
              <span className="text-yellow-300">Great vibes.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="mt-4 text-lg sm:text-xl text-orange-100/90 max-w-xl mx-auto"
            >
              Order from the best local restaurants with easy tracking and lightning-fast delivery.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="mt-8 max-w-2xl mx-auto space-y-3"
            >
              <form onSubmit={handleSearch} className="relative">
                <div className="flex items-center bg-white/20 backdrop-blur-md rounded-2xl p-1.5 border border-white/20 shadow-2xl shadow-black/20">
                  <div className="flex items-center gap-2 pl-4 pr-2 border-r border-white/20">
                    <HiOutlineMapPin className="w-5 h-5 text-white/70" />
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Deliver to..."
                      className="w-28 sm:w-36 bg-transparent text-white placeholder-white/50 border-none focus:outline-none text-sm py-2.5"
                    />
                  </div>
                  <div className="relative flex-1">
                    <HiMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400 w-5 h-5" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search pizza, burger, biryani..."
                      className="w-full pl-11 pr-4 py-2.5 bg-transparent text-white placeholder:text-white/50 border-none focus:outline-none text-sm"
                    />
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    className="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-orange-500/30 transition-all text-sm mr-1"
                  >
                    Search
                  </motion.button>
                </div>
              </form>
              <div className="flex flex-wrap justify-center gap-2 text-white/70 text-xs">
                {['Pizza', 'Burger', 'Biryani', 'Shawarma', 'Chinese', 'BBQ', 'Drinks', 'Desserts'].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => { setSearchQuery(item); }}
                    className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-full transition-colors"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* SEARCH RESULTS */}
      {searchResults !== null && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Search Results</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {searchResults.length} {searchResults.length === 1 ? 'item' : 'items'} found
                </p>
              </div>
              <button onClick={clearSearch} className="text-sm text-orange-500 hover:text-orange-600 font-medium">
                Clear search
              </button>
            </div>
            {searchResults.length === 0 ? (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-16">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                  <HiMagnifyingGlass className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No foods found.</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Try searching for pizza, burger, biryani, or another item.</p>
              </motion.div>
            ) : (
              <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {searchResults.map((food) => (
                  <motion.div key={food._id} variants={itemAnim}><FoodCard food={food} /></motion.div>
                ))}
              </motion.div>
            )}
          </motion.div>
        </section>
      )}

      {/* CATEGORIES */}
      {!searchResults && (
        <section className="relative -mt-8 z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-white dark:bg-gray-900 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-800 p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Categories</h2>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-5 md:grid-cols-10 gap-3">
              {CATEGORIES.map((cat) => (
                <motion.button
                  key={cat.id}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`flex flex-col items-center gap-2 p-2.5 rounded-2xl transition-all duration-200 ${
                    activeCategory === cat.id
                      ? 'bg-gradient-to-b from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/25'
                      : 'bg-gray-50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-300 hover:bg-orange-50 dark:hover:bg-gray-800 border border-gray-100 dark:border-gray-700/50'
                  }`}
                >
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden ring-2 ring-offset-2 dark:ring-offset-gray-900 ring-gray-100 dark:ring-gray-700">
                    <img src={cat.image} alt={cat.name} loading="lazy" className="w-full h-full object-cover" />
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-semibold whitespace-nowrap">{cat.name}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </section>
      )}

      {/* CATEGORY FILTER RESULTS */}
      {activeCategory && !searchResults && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1).replace('-', ' ')}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {displayFoods.length} {displayFoods.length === 1 ? 'item' : 'items'} available
                </p>
              </div>
              <button onClick={() => setActiveCategory(null)} className="text-sm text-orange-500 hover:text-orange-600 font-medium">
                Clear filter
              </button>
            </div>
            {displayFoods.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                  <HiOutlineShoppingBag className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No items in this category</h3>
              </div>
            ) : (
              <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {displayFoods.map((food) => (
                  <motion.div key={food._id} variants={itemAnim}><FoodCard food={food} /></motion.div>
                ))}
              </motion.div>
            )}
          </motion.div>
        </section>
      )}

      {/* NEWLY ADDED FOODS */}
      {showNewlyAdded && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Newly Added Foods</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Fresh from the kitchen</p>
              </div>
              <Link to="/foods" className="text-sm text-orange-500 hover:text-orange-600 font-medium flex items-center gap-1">
                View all <HiChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <LoadingSkeleton key={i} className="h-72 rounded-2xl" />
                ))}
              </div>
            ) : newlyAdded.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-400 dark:text-gray-500">No foods available yet.</p>
              </div>
            ) : (
              <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {(Array.isArray(newlyAdded) ? newlyAdded : []).map((food) => (
                  <motion.div key={food._id} variants={itemAnim}><FoodCard food={food} /></motion.div>
                ))}
              </motion.div>
            )}
          </motion.div>
        </section>
      )}

    </div>
  );
}