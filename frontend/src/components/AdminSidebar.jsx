import { NavLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../redux/slices/authSlice'
import { HiOutlineChartBarSquare, HiOutlineShoppingBag, HiOutlineRectangleGroup, HiOutlineClipboardDocumentList, HiOutlineUsers, HiOutlineCog6Tooth, HiOutlineUser, HiOutlineArrowRightOnRectangle } from 'react-icons/hi2'

const links = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: HiOutlineChartBarSquare },
  { to: '/admin/dashboard/foods', label: 'Foods', icon: HiOutlineShoppingBag },
  { to: '/admin/dashboard/categories', label: 'Categories', icon: HiOutlineRectangleGroup },
  { to: '/admin/dashboard/orders', label: 'Orders', icon: HiOutlineClipboardDocumentList },
  { to: '/admin/dashboard/users', label: 'Users', icon: HiOutlineUsers },
  { to: '/admin/dashboard/settings', label: 'Settings', icon: HiOutlineCog6Tooth },
  { to: '/admin/dashboard/profile', label: 'Profile', icon: HiOutlineUser },
]

export default function AdminSidebar({ mobileOpen, onClose }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)

  const handleLogout = () => {
    dispatch(logout())
    navigate('/admin/login')
  }
  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />
      )}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-gray-900 text-white flex flex-col transition-transform duration-300 lg:translate-x-0 ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-800">
          <div className="w-8 h-8 rounded-lg overflow-hidden bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white font-bold text-sm">
            {user?.avatar ? (
              <img src={user.avatar.startsWith('http') ? user.avatar : '/uploads/' + user.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              'F'
            )}
          </div>
          <span className="text-lg font-bold">FoodExpress</span>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
               end={link.to === '/admin/dashboard'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`
              }
            >
              <link.icon className="w-5 h-5 shrink-0" />
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-800 space-y-2">
          <button onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-gray-800 transition-all duration-200">
            <HiOutlineArrowRightOnRectangle className="w-5 h-5 shrink-0" />
            Logout
          </button>
          <p className="text-xs text-gray-500 px-4">FoodExpress v1.0.0</p>
        </div>
      </aside>
    </>
  )
}
