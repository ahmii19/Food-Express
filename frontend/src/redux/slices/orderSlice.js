import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import * as orderService from '../../services/orderService'

export const createOrder = createAsyncThunk(
  'order/createOrder',
  async (orderData, { rejectWithValue }) => {
    try {
      const { data } = await orderService.createOrder(orderData)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create order')
    }
  }
)

export const fetchMyOrders = createAsyncThunk(
  'order/fetchMyOrders',
  async (params, { rejectWithValue }) => {
    try {
      const { data } = await orderService.getMyOrders(params)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch orders')
    }
  }
)

export const fetchOrder = createAsyncThunk(
  'order/fetchOrder',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await orderService.getOrder(id)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch order')
    }
  }
)

export const fetchRestaurantOrders = createAsyncThunk(
  'order/fetchRestaurantOrders',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await orderService.getRestaurantOrders()
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch restaurant orders')
    }
  }
)

export const fetchRiderOrders = createAsyncThunk(
  'order/fetchRiderOrders',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await orderService.getRiderOrders()
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch rider orders')
    }
  }
)

export const fetchAllOrders = createAsyncThunk(
  'order/fetchAllOrders',
  async (params, { rejectWithValue }) => {
    try {
      const { data } = await orderService.getAllOrders(params)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch all orders')
    }
  }
)

export const updateOrderStatus = createAsyncThunk(
  'order/updateOrderStatus',
  async ({ id, status, reason }, { rejectWithValue }) => {
    try {
      const { data } = await orderService.updateOrderStatus(id, status, reason)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update order status')
    }
  }
)

export const assignRider = createAsyncThunk(
  'order/assignRider',
  async ({ id, riderId }, { rejectWithValue }) => {
    try {
      const { data } = await orderService.assignRider(id, riderId)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to assign rider')
    }
  }
)

export const cancelOrder = createAsyncThunk(
  'order/cancelOrder',
  async ({ id, reason }, { rejectWithValue }) => {
    try {
      const { data } = await orderService.cancelOrder(id, reason)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to cancel order')
    }
  }
)

export const fetchOrderStats = createAsyncThunk(
  'order/fetchOrderStats',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await orderService.getOrderStats()
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch order stats')
    }
  }
)

const initialState = {
  orders: [],
  order: null,
  loading: false,
  error: null,
  totalPages: 1,
  stats: null,
}

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    clearOrderError: (state) => {
      state.error = null
    },
    clearOrder: (state) => {
      state.order = null
    },
    setOrderLoading: (state, action) => {
      state.loading = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false
        const newOrder = action.payload.data || action.payload.order || action.payload
        if (newOrder && typeof newOrder === 'object') state.orders.unshift(newOrder)
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchMyOrders.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.loading = false
        state.orders = Array.isArray(action.payload.data) ? action.payload.data : []
        state.totalPages = action.payload.pagination?.totalPages || 1
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchOrder.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchOrder.fulfilled, (state, action) => {
        state.loading = false
        state.order = action.payload.data || action.payload.order || action.payload
      })
      .addCase(fetchOrder.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchRestaurantOrders.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchRestaurantOrders.fulfilled, (state, action) => {
        state.loading = false
        state.orders = Array.isArray(action.payload.data) ? action.payload.data : []
      })
      .addCase(fetchRestaurantOrders.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchRiderOrders.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchRiderOrders.fulfilled, (state, action) => {
        state.loading = false
        state.orders = Array.isArray(action.payload.data) ? action.payload.data : []
      })
      .addCase(fetchRiderOrders.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchAllOrders.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchAllOrders.fulfilled, (state, action) => {
        state.loading = false
        state.orders = Array.isArray(action.payload.data) ? action.payload.data : []
        state.totalPages = action.payload.pagination?.totalPages || 1
      })
      .addCase(fetchAllOrders.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(updateOrderStatus.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        state.loading = false
        const updated = action.payload.data || action.payload.order || action.payload
        if (updated && typeof updated === 'object' && updated._id) {
          const index = state.orders.findIndex((o) => o._id === updated._id)
          if (index !== -1) state.orders[index] = updated
          if (state.order?._id === updated._id) state.order = updated
        }
      })
      .addCase(updateOrderStatus.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(assignRider.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(assignRider.fulfilled, (state, action) => {
        state.loading = false
        const updated = action.payload.data || action.payload.order || action.payload
        if (updated && typeof updated === 'object' && updated._id) {
          const index = state.orders.findIndex((o) => o._id === updated._id)
          if (index !== -1) state.orders[index] = updated
          if (state.order?._id === updated._id) state.order = updated
        }
      })
      .addCase(assignRider.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(cancelOrder.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.loading = false
        const updated = action.payload.data || action.payload.order || action.payload
        if (updated && typeof updated === 'object' && updated._id) {
          const index = state.orders.findIndex((o) => o._id === updated._id)
          if (index !== -1) state.orders[index] = updated
          if (state.order?._id === updated._id) state.order = updated
        }
      })
      .addCase(cancelOrder.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchOrderStats.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchOrderStats.fulfilled, (state, action) => {
        state.loading = false
        state.stats = action.payload
      })
      .addCase(fetchOrderStats.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { clearOrderError, clearOrder, setOrderLoading } = orderSlice.actions
export default orderSlice.reducer