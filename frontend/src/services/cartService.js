import API from './api'

export const getCart = () => API.get('/cart')

export const addToCart = (foodId, restaurantId, quantity) =>
  API.post('/cart', { foodId, restaurantId, quantity })

export const updateCartItem = (itemId, quantity) =>
  API.put(`/cart/${itemId}`, { quantity })

export const removeCartItem = (itemId) => API.delete(`/cart/${itemId}`)

export const clearCart = () => API.delete('/cart')