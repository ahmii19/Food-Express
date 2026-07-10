import API from './api'

export const getAdminStats = () => API.get('/dashboard/admin')

export const getRestaurantStats = () => API.get('/dashboard/restaurant')

export const getRiderStats = () => API.get('/dashboard/rider')