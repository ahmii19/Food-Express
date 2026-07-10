import API from './api'

export const getRestaurants = (params) => API.get('/restaurants', { params })

export const getRestaurant = (id) => API.get(`/restaurants/${id}`)

export const getTopRated = () => API.get('/restaurants/top-rated')

export const getMyRestaurant = () => API.get('/restaurants/my-restaurant')

export const createRestaurant = (data) =>
  API.post('/restaurants', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const updateRestaurant = (id, data) =>
  API.put(`/restaurants/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const updateStatus = (id, status) =>
  API.put(`/restaurants/${id}/status`, { status })

export const getRestaurantOrders = (id) =>
  API.get(`/restaurants/${id}/orders`)

export const getSalesChart = (id) =>
  API.get(`/restaurants/${id}/sales`)

export const getPopularFoods = (id) =>
  API.get(`/restaurants/${id}/popular-foods`)

export const approveRestaurant = (id) =>
  API.put(`/restaurants/${id}/approve`)

export const deleteRestaurant = (id) => API.delete(`/restaurants/${id}`)