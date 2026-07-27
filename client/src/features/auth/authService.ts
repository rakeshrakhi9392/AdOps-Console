import axios from 'axios'
import type { AuthUser, LoginCredentials, RegisterCredentials } from '../../types'
import { API_BASE_URL } from '../../config/api'

const API_URL = `${API_BASE_URL}/api/users`

const register = async (userData: RegisterCredentials): Promise<AuthUser> => {
  const response = await axios.post<AuthUser>(API_URL, userData)

  if (response.data) {
    localStorage.setItem('user', JSON.stringify(response.data))
  }
  return response.data
}

const login = async (userData: LoginCredentials): Promise<AuthUser> => {
  const response = await axios.post<AuthUser>(`${API_URL}/login`, userData)
  if (response.data) {
    localStorage.setItem('user', JSON.stringify(response.data))
  }
  return response.data
}

const logOut = (): void => {
  localStorage.removeItem('user')
}

const authService = {
  register,
  logOut,
  login,
}

export default authService
