import { api } from '../api'

export const bandeiraCartaoService = {
  list() {
    return api.get('/bandeiras-cartao')
  },
  getById(id: number | string) {
    return api.get(`/bandeiras-cartao/${id}`)
  },
  create(payload: Record<string, any>) {
    return api.post('/bandeiras-cartao', payload)
  },
  update(id: number | string, payload: Record<string, any>) {
    return api.put(`/bandeiras-cartao/${id}`, payload)
  },
  remove(id: number | string) {
    return api.delete(`/bandeiras-cartao/${id}`)
  },
}
