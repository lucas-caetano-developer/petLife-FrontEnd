import { api } from '../api'

export const cartaoService = {
  list() {
    return api.get('/cartoes')
  },
  create(payload: Record<string, any>) {
    return api.post('/cartoes', payload)
  },
  updatePreferencial(cartaoId: number | string, payload: { preferencial: boolean }) {
    return api.patch(`/cartoes/${cartaoId}/preferencial`, payload)
  },
  remove(cartaoId: number | string) {
    return api.delete(`/cartoes/${cartaoId}`)
  },
}
