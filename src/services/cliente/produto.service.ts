import { api } from '../api'

export const produtoService = {
  search(filters: Record<string, any> = {}) {
    return api.get('/produtos', { params: filters })
  },

  getById(produtoId: number | string) {
    return api.get(`/produtos/${produtoId}`)
  },
}
