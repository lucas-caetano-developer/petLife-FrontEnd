import { api } from '../api'

export const dominioService = {
  getAll() {
    return api.get('/dominios')
  },
}
