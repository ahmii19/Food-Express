import API from './api'

export const getAvailableOrders = () => API.get('/riders/available-orders')

export const acceptDelivery = (orderId) =>
  API.post(`/riders/accept/${orderId}`)

export const rejectDelivery = (orderId) =>
  API.post(`/riders/reject/${orderId}`)

export const updateDeliveryStatus = (orderId, status) =>
  API.put(`/riders/delivery-status/${orderId}`, { status })

export const getEarnings = () => API.get('/riders/earnings')

export const getDeliveries = () => API.get('/riders/deliveries')

export const updateLocation = (lat, lng) =>
  API.put('/riders/location', { lat, lng })

export const getRiders = () => API.get('/riders/all')

export const verifyRider = (id) => API.put(`/riders/${id}/verify`)