import { motion } from 'framer-motion'
import { FaWhatsapp } from 'react-icons/fa'

export default function WhatsAppButton() {
  const handleClick = () => {
    window.open('https://wa.me/923181706002', '_blank', 'noopener,noreferrer')
  }

  return (
    <motion.button
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 1, type: 'spring', stiffness: 260, damping: 20 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={handleClick}
      className="fixed bottom-6 right-6 z-50 w-14 h-14 flex items-center justify-center rounded-full shadow-lg hover:shadow-xl transition-shadow"
      style={{ backgroundColor: '#25D366' }}
      aria-label="Contact on WhatsApp"
    >
      <FaWhatsapp className="w-7 h-7 text-white" />
    </motion.button>
  )
}
