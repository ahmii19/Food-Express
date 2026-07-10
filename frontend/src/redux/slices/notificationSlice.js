import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import * as notificationService from '../../services/notificationService'

export const fetchNotifications = createAsyncThunk(
  'notification/fetchNotifications',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await notificationService.getNotifications()
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch notifications')
    }
  }
)

export const fetchUnreadCount = createAsyncThunk(
  'notification/fetchUnreadCount',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await notificationService.getUnreadCount()
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch unread count')
    }
  }
)

export const markAsRead = createAsyncThunk(
  'notification/markAsRead',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await notificationService.markAsRead(id)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to mark as read')
    }
  }
)

export const markAllAsRead = createAsyncThunk(
  'notification/markAllAsRead',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await notificationService.markAllAsRead()
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to mark all as read')
    }
  }
)

export const deleteNotification = createAsyncThunk(
  'notification/deleteNotification',
  async (id, { rejectWithValue }) => {
    try {
      await notificationService.deleteNotification(id)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete notification')
    }
  }
)

const initialState = {
  notifications: [],
  unreadCount: 0,
  foodNotifications: [],
  newFoodCount: 0,
  loading: false,
}

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    addFoodNotification(state, action) {
      const food = action.payload
      state.foodNotifications.unshift({
        _id: `food_${food._id}_${Date.now()}`,
        title: 'New Food Added',
        message: food.name,
        foodImage: food.image,
        foodName: food.name,
        createdAt: new Date().toISOString(),
        isRead: false,
        type: 'new_food',
      })
      state.newFoodCount += 1
      state.unreadCount += 1
    },
    clearFoodNotifications(state) {
      state.foodNotifications = []
      state.newFoodCount = 0
    },
    markNotificationsRead(state) {
      if (Array.isArray(state.foodNotifications)) {
        state.foodNotifications.forEach((n) => { n.isRead = true })
      }
      state.newFoodCount = 0
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false
        const dbNotifs = Array.isArray(action.payload.data) ? action.payload.data : []
        state.notifications = [...state.foodNotifications, ...dbNotifs]
      })
      .addCase(fetchNotifications.rejected, (state) => {
        state.loading = false
      })
      .addCase(fetchUnreadCount.fulfilled, (state, action) => {
        const dbCount = action.payload.data?.count ?? action.payload.count ?? 0
        state.unreadCount = dbCount + state.newFoodCount
      })
      .addCase(markAsRead.fulfilled, (state, action) => {
        const updated = action.payload.data || action.payload.notification || action.payload
        if (updated?._id && Array.isArray(state.notifications)) {
          const index = state.notifications.findIndex((n) => n._id === updated._id)
          if (index !== -1) state.notifications[index] = updated
        }
        if (state.unreadCount > 0) state.unreadCount -= 1
      })
      .addCase(markAllAsRead.fulfilled, (state) => {
        if (Array.isArray(state.notifications)) {
          state.notifications.forEach((n) => { n.isRead = true })
        }
        state.unreadCount = state.newFoodCount
      })
      .addCase(deleteNotification.fulfilled, (state, action) => {
        state.notifications = Array.isArray(state.notifications)
          ? state.notifications.filter((n) => n._id !== action.payload)
          : []
      })
  },
})

export const { addFoodNotification, clearFoodNotifications, markNotificationsRead } = notificationSlice.actions
export default notificationSlice.reducer