import { api } from '../api'

export const cupomPromocionalAdminService = {
  list() {
    return api.get('/cupons')
  },
  getById(id: number | string) {
    return api.get(`/cupons/${id}`)
  },
  create(payload: Record<string, any>) {
    return api.post('/cupons', payload)
  },
  update(id: number | string, payload: Record<string, any>) {
    return api.put(`/cupons/${id}`, payload)
  },
  remove(id: number | string) {
    return api.delete(`/cupons/${id}`)
  },
}
