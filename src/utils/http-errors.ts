import { AxiosError } from 'axios'

export function getApiErrorMessage(error: unknown): string {
  if (!error) return 'Erro inesperado.'

  const axiosError = error as AxiosError<any>

  if (axiosError.response?.data?.message) {
    return axiosError.response.data.message
  }

  const anyError = error as any
  if (anyError.data?.message) {
    return anyError.data.message
  }

  if (axiosError.message && !axiosError.message.includes('status code')) {
    return axiosError.message
  }

  return 'Ocorreu um erro inesperado ao se comunicar com o servidor.'
}
