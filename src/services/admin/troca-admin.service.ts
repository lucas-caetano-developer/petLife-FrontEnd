import { api } from '../api'

export const trocaAdminService = {
  listAll() {
    return api.get('/trocas/admin')
  },
  concluir(id: number | string, payload: Record<string, any>) {
    return api.patch(`/trocas/admin/${id}/concluir`, payload)
  },
  getById(id: number | string) {
    return api.get(`/trocas/admin/${id}`)
  },
}
