import axios, { AxiosError, type InternalAxiosRequestConfig, type AxiosRequestConfig } from 'axios'
import { useAuthStore } from '../stores/auth'
import router from '../router'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
})

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const authStore = useAuthStore()
    const token = authStore.token

    if (token && token !== 'undefined' && token !== 'null') {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error: AxiosError) => {
    const originalRequest = error.config

    if (originalRequest && originalRequest.url && originalRequest.url.includes('/auth')) {
      return Promise.reject(error)
    }

    if (error.response && error.response.status === 401) {
      console.warn('Sessão expirada ou não autorizada. Deslogando...')

      const authStore = useAuthStore()
      authStore.logout()

      router.push({ name: 'login', query: { redirect: router.currentRoute.value.fullPath } })
    }

    return Promise.reject(error)
  },
)

declare module 'axios' {
  export interface AxiosInstance {
    get<T = any, R = any, D = any>(url: string, config?: AxiosRequestConfig<D>): Promise<R>
    post<T = any, R = any, D = any>(
      url: string,
      data?: D,
      config?: AxiosRequestConfig<D>,
    ): Promise<R>
    put<T = any, R = any, D = any>(
      url: string,
      data?: D,
      config?: AxiosRequestConfig<D>,
    ): Promise<R>
    patch<T = any, R = any, D = any>(
      url: string,
      data?: D,
      config?: AxiosRequestConfig<D>,
    ): Promise<R>
    delete<T = any, R = any, D = any>(url: string, config?: AxiosRequestConfig<D>): Promise<R>
  }
}
