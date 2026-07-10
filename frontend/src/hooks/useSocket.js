import { useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import { useDispatch, useSelector } from 'react-redux'
import { fetchNotifications, fetchUnreadCount, addFoodNotification, clearFoodNotifications } from '../redux/slices/notificationSlice'
import { fetchMyOrders, fetchOrder } from '../redux/slices/orderSlice'
import toast from 'react-hot-toast'

export function useSocket() {
  const dispatch = useDispatch()
  const { user, isAuthenticated, token } = useSelector((state) => state.auth)
  const socketRef = useRef(null)

  useEffect(() => {
    if (!isAuthenticated || !user || !token) return

    const socket = io('/', {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      query: { auth_token: token },
    })

    socketRef.current = socket

    socket.on('connect', () => {
      socket.emit('join', user._id)
    })

    socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message)
    })

    socket.on('notification', () => {
      dispatch(fetchNotifications())
      dispatch(fetchUnreadCount())
    })

    socket.on('order_updated', (updatedOrder) => {
      dispatch(fetchMyOrders())
      if (updatedOrder?._id) {
        dispatch(fetchOrder(updatedOrder._id))
      }
      const statusLabels = {
        accepted: 'Your order has been accepted',
        preparing: 'Your food is being prepared',
        out_for_delivery: 'Your order is out for delivery',
        delivered: 'Your order has been delivered',
        cancelled: 'Your order has been cancelled',
      }
      const msg = statusLabels[updatedOrder?.status]
      if (msg) toast.success(msg, { duration: 4000 })
    })

    socket.on('new_food', (food) => {
      if (window.__onNewFood) window.__onNewFood(food)
      dispatch(addFoodNotification(food))
      dispatch(fetchUnreadCount())
      toast.success(`New Food Added: ${food.name}`, { duration: 4000 })
    })

    socket.on('new_order', () => {
      dispatch(fetchMyOrders())
    })

    socket.on('notification', (notification) => {
      dispatch(fetchNotifications())
      dispatch(fetchUnreadCount())
      if (notification?.title) {
        toast(notification.title, { duration: 3000 })
      }
    })

    socket.on('rider_location', () => {
      dispatch(fetchMyOrders())
    })

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [dispatch, isAuthenticated, user])

  return socketRef
}

export default useSocket