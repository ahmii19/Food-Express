import { Link } from 'react-router-dom'
import { FaFacebook, FaTwitter, FaInstagram, FaYoutube } from 'react-icons/fa'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-gray-950 dark:bg-[#0a0a0f] text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-lg shadow-orange-500/20">
                <span className="text-white font-black text-sm">F</span>
              </div>
              <span className="text-xl font-extrabold bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">FoodExpress</span>
            </Link>
            <p className="text-sm text-gray-500 leading-relaxed max-w-xs">
              Your favorite food, delivered fast and fresh. Order from the best local restaurants with easy tracking and lightning-fast delivery.
            </p>
            <div className="flex items-center gap-3 mt-6">
              <a href="#" className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-800 hover:bg-orange-500 text-gray-400 hover:text-white transition-all duration-200"><FaFacebook /></a>
              <a href="#" className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-800 hover:bg-orange-500 text-gray-400 hover:text-white transition-all duration-200"><FaTwitter /></a>
              <a href="https://www.instagram.com/ahmed__khnn/" className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-800 hover:bg-orange-500 text-gray-400 hover:text-white transition-all duration-200"><FaInstagram /></a>
              <a href="#" className="w-10 h-10 flex items-center justify-center rounded-xl bg-gray-800 hover:bg-orange-500 text-gray-400 hover:text-white transition-all duration-200"><FaYoutube /></a>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-5">Company</h4>
            <ul className="space-y-3">
              {['About Us', 'Careers', 'Blog', 'Partner With Us'].map((item) => (
                <li key={item}>
                  <Link to="#" className="text-sm text-gray-500 hover:text-orange-400 transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-5">Support</h4>
            <ul className="space-y-3">
              {['Help Center', 'Safety', 'Contact Us', 'FAQs'].map((item) => (
                <li key={item}>
                  <Link to="#" className="text-sm text-gray-500 hover:text-orange-400 transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-5">Contact</h4>
            <ul className="space-y-3">
              <li className="text-sm text-gray-500">ahmedkhanghaleja4@gmail.com</li>
              <li className="text-sm text-gray-500">+92 318 1706002</li>
              <li className="text-sm text-gray-500">AL Quresh Town Zpr, RYK</li>
            </ul>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mt-6 mb-3">Legal</h4>
            <ul className="space-y-3">
              {['Terms of Service', 'Privacy Policy', 'Refund Policy'].map((item) => (
                <li key={item}>
                  <Link to="#" className="text-sm text-gray-500 hover:text-orange-400 transition-colors">{item}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-600">
              &copy; {currentYear} FoodExpress. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-xs text-gray-600">
              <Link to="#" className="hover:text-orange-400 transition-colors">Terms</Link>
              <Link to="#" className="hover:text-orange-400 transition-colors">Privacy</Link>
              <Link to="#" className="hover:text-orange-400 transition-colors">Cookies</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}