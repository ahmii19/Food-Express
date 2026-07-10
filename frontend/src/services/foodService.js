import API from './api'

export const getFoods = (params) => API.get('/foods', { params })

export const getFood = (id) => API.get(`/foods/${id}`)

export const getPopularFoods = () => API.get('/foods/popular')

export const getRecommendedFoods = () => API.get('/foods/recommended')

export const getFoodsByRestaurant = (restaurantId) =>
  API.get(`/foods/restaurant/${restaurantId}`)

export const createFood = (formData) =>
  API.post('/foods', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const updateFood = (id, formData) =>
  API.put(`/foods/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const deleteFood = (id) => API.delete(`/foods/${id}`)

export const toggleFoodAvailability = (id) =>
  API.put(`/foods/${id}/availability`)