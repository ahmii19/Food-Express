import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { HiOutlineMagnifyingGlass } from 'react-icons/hi2'
import { FiTruck, FiShield, FiClock } from 'react-icons/fi'

const features = [
  { icon: FiTruck, label: 'Fast Delivery' },
  { icon: FiShield, label: 'Fresh Food' },
  { icon: FiClock, label: '24/7 Service' },
]

export default function Hero() {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/foods?search=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
  }

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="relative overflow-hidden"
      style={{
        backgroundImage: "linear-gradient(rgba(0,0,0,.45), rgba(0,0,0,.45)), url('https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1920&q=80')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        minHeight: '550px',
        height: '65vh',
        maxHeight: '650px',
      }}
    >
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 lg:py-36 h-full flex items-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="text-center max-w-3xl mx-auto w-full"
        >
          <motion.h1
            variants={itemVariants}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white leading-tight"
          >
            Delicious Food,<br />
            <span className="text-yellow-300">Delivered To Your Door</span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mt-4 text-lg sm:text-xl text-gray-200 max-w-xl mx-auto"
          >
            Order from the best local restaurants with easy tracking and fast delivery right to your doorstep.
          </motion.p>

          <motion.form
            variants={itemVariants}
            onSubmit={handleSearch}
            className="mt-8 max-w-lg mx-auto"
          >
            <div className="flex items-center bg-white/20 backdrop-blur-sm rounded-full p-1.5">
              <div className="relative flex-1">
                <HiOutlineMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-white/70 w-5 h-5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for food or restaurant..."
                  className="w-full pl-12 pr-4 py-3 bg-transparent text-white placeholder-white/60 border-none focus:outline-none text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-white text-orange-600 font-semibold rounded-full hover:bg-orange-50 transition-colors text-sm"
              >
                Search
              </button>
            </div>
          </motion.form>

          <motion.div
            variants={itemVariants}
            className="mt-10 flex flex-wrap justify-center gap-6"
          >
            {features.map((feature) => (
              <div key={feature.label} className="flex items-center gap-2 text-white/90">
                <feature.icon className="w-5 h-5" />
                <span className="text-sm font-medium">{feature.label}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-gray-50 dark:from-gray-900 to-transparent" />
    </motion.section>
  )
}
