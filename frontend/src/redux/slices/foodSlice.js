import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import * as foodService from '../../services/foodService'

export const fetchFoods = createAsyncThunk(
  'food/fetchFoods',
  async (params, { rejectWithValue }) => {
    try {
      const { data } = await foodService.getFoods(params)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch foods')
    }
  }
)

export const fetchFood = createAsyncThunk(
  'food/fetchFood',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await foodService.getFood(id)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch food')
    }
  }
)

export const fetchRecommendedFoods = createAsyncThunk(
  'food/fetchRecommendedFoods',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await foodService.getRecommendedFoods()
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch recommended foods')
    }
  }
)

export const fetchFoodsByRestaurant = createAsyncThunk(
  'food/fetchFoodsByRestaurant',
  async (restaurantId, { rejectWithValue }) => {
    try {
      const { data } = await foodService.getFoodsByRestaurant(restaurantId)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch restaurant foods')
    }
  }
)

export const createFood = createAsyncThunk(
  'food/createFood',
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await foodService.createFood(formData)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create food')
    }
  }
)

export const updateFood = createAsyncThunk(
  'food/updateFood',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const { data } = await foodService.updateFood(id, formData)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update food')
    }
  }
)

export const deleteFood = createAsyncThunk(
  'food/deleteFood',
  async (id, { rejectWithValue }) => {
    try {
      await foodService.deleteFood(id)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete food')
    }
  }
)

export const toggleFoodAvailability = createAsyncThunk(
  'food/toggleFoodAvailability',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await foodService.toggleFoodAvailability(id)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to toggle availability')
    }
  }
)

const initialState = {
  foods: [],
  food: null,
  recommendedFoods: [],
  loading: false,
  error: null,
  totalPages: 1,
  currentPage: 1,
  totalFoods: 0,
}

const foodSlice = createSlice({
  name: 'food',
  initialState,
  reducers: {
    clearFoodError: (state) => {
      state.error = null
    },
    clearFood: (state) => {
      state.food = null
    },
    setFoodLoading: (state, action) => {
      state.loading = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFoods.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchFoods.fulfilled, (state, action) => {
        state.loading = false
        state.foods = Array.isArray(action.payload.data) ? action.payload.data : []
        state.totalPages = action.payload.pagination?.totalPages || 1
        state.currentPage = action.payload.pagination?.page || 1
        state.totalFoods = action.payload.pagination?.total || 0
      })
      .addCase(fetchFoods.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchFood.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchFood.fulfilled, (state, action) => {
        state.loading = false
        state.food = action.payload.data || action.payload.food || action.payload
      })
      .addCase(fetchFood.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(fetchRecommendedFoods.fulfilled, (state, action) => {
        state.recommendedFoods = Array.isArray(action.payload.data) ? action.payload.data : []
      })
      .addCase(fetchFoodsByRestaurant.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchFoodsByRestaurant.fulfilled, (state, action) => {
        state.loading = false
        state.foods = Array.isArray(action.payload.data) ? action.payload.data : []
      })
      .addCase(fetchFoodsByRestaurant.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(createFood.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(createFood.fulfilled, (state, action) => {
        state.loading = false
        const newFood = action.payload.data || action.payload.food || action.payload
        if (newFood && typeof newFood === 'object') state.foods.unshift(newFood)
      })
      .addCase(createFood.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(updateFood.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateFood.fulfilled, (state, action) => {
        state.loading = false
        const updated = action.payload.data || action.payload.food || action.payload
        if (updated && typeof updated === 'object' && updated._id) {
          const index = state.foods.findIndex((f) => f._id === updated._id)
          if (index !== -1) state.foods[index] = updated
          if (state.food?._id === updated._id) state.food = updated
        }
      })
      .addCase(updateFood.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(deleteFood.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(deleteFood.fulfilled, (state, action) => {
        state.loading = false
        state.foods = state.foods.filter((f) => f._id !== action.payload)
      })
      .addCase(deleteFood.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(toggleFoodAvailability.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(toggleFoodAvailability.fulfilled, (state, action) => {
        state.loading = false
        const updated = action.payload.data || action.payload.food || action.payload
        if (updated && typeof updated === 'object' && updated._id) {
          const index = state.foods.findIndex((f) => f._id === updated._id)
          if (index !== -1) state.foods[index] = updated
          if (state.food?._id === updated._id) state.food = updated
        }
      })
      .addCase(toggleFoodAvailability.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { clearFoodError, clearFood, setFoodLoading } = foodSlice.actions
export default foodSlice.reducer