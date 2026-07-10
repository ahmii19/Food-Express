import API from './api'

export const getCategories = () => API.get('/categories')

export const getCategory = (id) => API.get(`/categories/${id}`)

export const createCategory = (data) =>
  API.post('/categories', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const updateCategory = (id, data) =>
  API.put(`/categories/${id}`, data)

export const deleteCategory = (id) => API.delete(`/categories/${id}`)