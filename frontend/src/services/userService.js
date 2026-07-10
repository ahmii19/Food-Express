import API from './api'

export const getUsers = (params) => API.get('/users', { params })

export const getUser = (id) => API.get(`/users/${id}`)

export const getFavorites = () => API.get('/users/favorites')

export const addFavoriteRestaurant = (id) =>
  API.post(`/users/favorites/restaurant/${id}`)

export const removeFavoriteRestaurant = (id) =>
  API.delete(`/users/favorites/restaurant/${id}`)

export const addFavoriteFood = (id) =>
  API.post(`/users/favorites/food/${id}`)

export const removeFavoriteFood = (id) =>
  API.delete(`/users/favorites/food/${id}`)

export const blockUser = (id) => API.put(`/users/${id}/block`)

export const unblockUser = (id) => API.put(`/users/${id}/unblock`)

export const deleteUser = (id) => API.delete(`/users/${id}`)