import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { HiOutlineSun, HiOutlineMoon, HiOutlineArrowRightEndOnRectangle, HiOutlineBell, HiOutlineBars3, HiOutlineArrowLeftOnRectangle } from 'react-icons/hi2'
import { useTheme } from '../context/ThemeContext'
import { logout } from '../redux/slices/authSlice'

export default function AdminHeader({ onToggleSidebar }) {
  const dispatch = useDispatch()
  const { darkMode, toggleDarkMode } = useTheme()
  const { user } = useSelector((state) => state.auth)

  const handleLogout = () => dispatch(logout())

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <HiOutlineBars3 className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Admin Panel</h1>
      </div>
      <div className="flex items-center gap-2">
        <button className="relative p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
          <HiOutlineBell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          {darkMode ? <HiOutlineSun className="w-5 h-5" /> : <HiOutlineMoon className="w-5 h-5" />}
        </button>
        <Link
          to="/"
          className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          title="Back to site"
        >
          <HiOutlineArrowLeftOnRectangle className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-3 ml-3 pl-3 border-l border-gray-200 dark:border-gray-700">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate max-w-[120px]">{user?.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[120px]">{user?.email}</p>
          </div>
          <div className="w-9 h-9 rounded-full overflow-hidden bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
            {user?.avatar ? (
              <img
                src={user.avatar.startsWith('http') ? user.avatar : user.avatar.startsWith('/uploads/') ? user.avatar : '/uploads/' + user.avatar}
                alt=""
                className="w-full h-full object-cover"
              />
            ) : (
              user?.name?.charAt(0)?.toUpperCase() || 'A'
            )}
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            title="Logout"
          >
            <HiOutlineArrowRightEndOnRectangle className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  )
}
