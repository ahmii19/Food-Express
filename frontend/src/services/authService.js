import API from './api'

export const registerUser = (userData) => API.post('/auth/register', userData)

export const loginUser = (email, password) => API.post('/auth/login', { email, password })

export const logoutUser = () => API.get('/auth/logout')

export const getMe = () => API.get('/auth/me')

export const updateProfile = (formData) =>
  API.put('/auth/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const changePassword = (data) => API.put('/auth/change-password', data)

export const forgotPassword = (email) => API.post('/auth/forgot-password', { email })

export const resetPassword = (token, password) =>
  API.put(`/auth/reset-password/${token}`, { password })
