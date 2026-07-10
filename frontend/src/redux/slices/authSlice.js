import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import * as authService from '../../services/authService'

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (userData, { rejectWithValue }) => {
    try {
      const { data } = await authService.registerUser(userData)
      localStorage.setItem('token', data.accessToken)
      if (data.refreshToken) localStorage.setItem('refreshToken', JSON.stringify(data.refreshToken))
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Registration failed')
    }
  }
)

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { data } = await authService.loginUser(email, password)
      localStorage.setItem('token', data.accessToken)
      localStorage.setItem('refreshToken', JSON.stringify(data.refreshToken))
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Login failed')
    }
  }
)

export const loadUser = createAsyncThunk(
  'auth/loadUser',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await authService.getMe()
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load user')
    }
  }
)

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      await authService.logoutUser()
      localStorage.removeItem('token')
      localStorage.removeItem('refreshToken')
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Logout failed')
    }
  }
)

export const updateUserProfile = createAsyncThunk(
  'auth/updateUserProfile',
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await authService.updateProfile(formData)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Update failed')
    }
  }
)

export const changeUserPassword = createAsyncThunk(
  'auth/changeUserPassword',
  async (passwordData, { rejectWithValue }) => {
    try {
      const { data } = await authService.changePassword(passwordData)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Password change failed')
    }
  }
)

export const forgotUserPassword = createAsyncThunk(
  'auth/forgotUserPassword',
  async (email, { rejectWithValue }) => {
    try {
      const { data } = await authService.forgotPassword(email)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to send reset email')
    }
  }
)

export const resetUserPassword = createAsyncThunk(
  'auth/resetUserPassword',
  async ({ token, password }, { rejectWithValue }) => {
    try {
      const { data } = await authService.resetPassword(token, password)
      return data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Password reset failed')
    }
  }
)

const initialState = {
  user: null,
  token: localStorage.getItem('token'),
  loading: false,
  error: null,
  isAuthenticated: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      state.user = action.payload.user
      state.token = action.payload.token
      state.isAuthenticated = true
      localStorage.setItem('token', action.payload.token)
    },
    logout: (state) => {
      state.user = null
      state.token = null
      state.isAuthenticated = false
      localStorage.removeItem('token')
      localStorage.removeItem('refreshToken')
    },
    clearError: (state) => {
      state.error = null
    },
    setLoading: (state, action) => {
      state.loading = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload.data
        state.token = action.payload.accessToken
        state.isAuthenticated = true
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload.data
        state.token = action.payload.accessToken
        state.isAuthenticated = true
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(loadUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(loadUser.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload.data
        state.isAuthenticated = true
      })
      .addCase(loadUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
        state.token = null
        state.isAuthenticated = false
        localStorage.removeItem('token')
        localStorage.removeItem('refreshToken')
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null
        state.token = null
        state.isAuthenticated = false
        localStorage.removeItem('token')
        localStorage.removeItem('refreshToken')
      })
      .addCase(updateUserProfile.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload.data
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(changeUserPassword.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(changeUserPassword.fulfilled, (state) => {
        state.loading = false
      })
      .addCase(changeUserPassword.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(forgotUserPassword.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(forgotUserPassword.fulfilled, (state) => {
        state.loading = false
      })
      .addCase(forgotUserPassword.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(resetUserPassword.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(resetUserPassword.fulfilled, (state) => {
        state.loading = false
      })
      .addCase(resetUserPassword.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  },
})

export const { setCredentials, logout, clearError, setLoading } = authSlice.actions
export default authSlice.reducer