import API from './api'

export const getFoodReviews = (foodId, params) =>
  API.get(`/reviews/food/${foodId}`, { params })

export const getRestaurantReviews = (restaurantId) =>
  API.get(`/reviews/restaurant/${restaurantId}`)

export const createReview = (data) => API.post('/reviews', data)

export const deleteReview = (id) => API.delete(`/reviews/${id}`)