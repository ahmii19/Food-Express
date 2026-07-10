import API from './api'

export const createOrder = (data) => API.post('/orders', data)

export const getMyOrders = (params) => API.get('/orders/my-orders', { params })

export const getOrder = (id) => API.get(`/orders/${id}`)

export const getRestaurantOrders = () => API.get('/orders/restaurant-orders')

export const getRiderOrders = () => API.get('/orders/rider-orders')

export const getAllOrders = (params) => API.get('/orders/all', { params })

export const updateOrderStatus = (id, status, reason) =>
  API.put(`/orders/${id}/status`, { status, reason })

export const assignRider = (id, riderId) =>
  API.put(`/orders/${id}/assign-rider`, { riderId })

export const cancelOrder = (id, reason) =>
  API.put(`/orders/${id}/cancel`, { reason })

export const getOrderStats = () => API.get('/orders/stats')