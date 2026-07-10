import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import foodReducer from './slices/foodSlice'
import cartReducer from './slices/cartSlice'
import orderReducer from './slices/orderSlice'
import notificationReducer from './slices/notificationSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    food: foodReducer,
    cart: cartReducer,
    order: orderReducer,
    notification: notificationReducer,
  },
})