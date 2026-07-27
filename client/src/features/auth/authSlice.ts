import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import authService from './authService'
import { getErrorMessage } from '../../utils/getErrorMessage'
import type { AuthUser, LoginCredentials, RegisterCredentials } from '../../types'
import type { RootState } from '../../app/store'

interface AuthState {
  user: AuthUser | null
  isError: boolean
  isSuccess: boolean
  isLoading: boolean
  message: string
}

const loadUserFromStorage = (): AuthUser | null => {
  const raw = localStorage.getItem('user')
  if (!raw) {
    return null
  }
  try {
    return JSON.parse(raw) as AuthUser
  } catch {
    localStorage.removeItem('user')
    return null
  }
}

const initialState: AuthState = {
  user: loadUserFromStorage(),
  isError: false,
  isSuccess: false,
  isLoading: false,
  message: '',
}

export const register = createAsyncThunk<
  AuthUser,
  RegisterCredentials,
  { state: RootState; rejectValue: string }
>('auth/register', async (user, thunkAPI) => {
  try {
    return await authService.register(user)
  } catch (error: unknown) {
    return thunkAPI.rejectWithValue(getErrorMessage(error))
  }
})

export const login = createAsyncThunk<
  AuthUser,
  LoginCredentials,
  { state: RootState; rejectValue: string }
>('auth/login', async (user, thunkAPI) => {
  try {
    return await authService.login(user)
  } catch (error: unknown) {
    return thunkAPI.rejectWithValue(getErrorMessage(error))
  }
})

export const logout = createAsyncThunk<void, void>('auth/logout', async () => {
  authService.logOut()
})

export const authSlice = createSlice({
  name: 'authSlice',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false
      state.isError = false
      state.isSuccess = false
      state.message = ''
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(register.pending, (state) => {
        state.isLoading = true
      })
      .addCase(register.fulfilled, (state, action: PayloadAction<AuthUser>) => {
        state.isLoading = false
        state.isSuccess = true
        state.user = action.payload
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload ?? 'Registration failed'
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null
      })
      .addCase(login.pending, (state) => {
        state.isLoading = true
      })
      .addCase(login.fulfilled, (state, action: PayloadAction<AuthUser>) => {
        state.isLoading = false
        state.isSuccess = true
        state.user = action.payload
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload ?? 'Login failed'
      })
  },
})

export const { reset } = authSlice.actions
export default authSlice.reducer
