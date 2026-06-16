import { api } from '../api'

export const avaliacaoService = {
  avaliar(payload: { produtoId: number; pedidoId: number; nota: number; comentario?: string }) {
    return api.post('/avaliacoes', payload)
  },

  listarMelhores() {
    return api.get('/avaliacoes/ranking')
  },

  listarPorProduto(produtoId: number | string) {
    return api.get(`/avaliacoes/produto/${produtoId}`)
  },
}
