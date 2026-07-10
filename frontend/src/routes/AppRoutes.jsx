import { Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

import MainLayout from '../layouts/MainLayout'
import AdminLayout from '../layouts/AdminLayout'

import Home from '../pages/Home'
import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'
import FoodDetails from '../pages/FoodDetails'
import Cart from '../pages/Cart'
import Checkout from '../pages/Checkout'
import MyOrders from '../pages/MyOrders'
import OrderDetails from '../pages/OrderDetails'
import Profile from '../pages/Profile'
import Favorites from '../pages/Favorites'
import FoodsPage from '../pages/FoodsPage'

import AdminLogin from '../pages/admin/AdminLogin'
import AdminDashboard from '../pages/admin/AdminDashboard'
import AdminFoods from '../pages/admin/AdminFoods'
import AdminCategories from '../pages/admin/AdminCategories'
import AdminOrders from '../pages/admin/AdminOrders'
import AdminUsers from '../pages/admin/AdminUsers'
import AdminSettings from '../pages/admin/AdminSettings'
import AdminProfile from '../pages/admin/AdminProfile'

function ProtectedRoute({ children, roles }) {
  const { user, token, loading } = useSelector((state) => state.auth)
  if (!token) return <Navigate to="/login" replace />
  if (token && loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full" /></div>
  if (roles && (!user || !roles.includes(user.role))) {
    if (roles.includes('admin')) return <Navigate to="/admin/login" replace />
    return <Navigate to="/" replace />
  }
  return children
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Customer Routes */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<Home />} />
        <Route path="foods" element={<FoodsPage />} />
        <Route path="food/:id" element={<FoodDetails />} />
        <Route path="cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
        <Route path="checkout" element={<ProtectedRoute roles={['customer']}><Checkout /></ProtectedRoute>} />
        <Route path="orders" element={<ProtectedRoute roles={['customer']}><MyOrders /></ProtectedRoute>} />
        <Route path="orders/:id" element={<ProtectedRoute><OrderDetails /></ProtectedRoute>} />
        <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="favorites" element={<ProtectedRoute roles={['customer']}><Favorites /></ProtectedRoute>} />
      </Route>

      {/* Customer Auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Admin Auth */}
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Admin Dashboard */}
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="foods" element={<AdminFoods />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="profile" element={<AdminProfile />} />
      </Route>

      <Route path="/notifications" element={<ProtectedRoute><Navigate to="/orders" replace /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}