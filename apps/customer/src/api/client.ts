import axios from 'axios'
import { useSessionStore } from '../store/sessionStore'

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000'

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 10000,
})

api.interceptors.request.use((config) => {
  const token = useSessionStore.getState().sessionToken
  if (token) {
    config.headers['x-session-token'] = token
  }
  return config
})
