import { api } from '../api'

export const produtoVisitadoService = {
  registrar(produtoId: number) {
    return api.post('/produtos-visitados', { produtoId })
  },
  listar() {
    return api.get('/produtos-visitados')
  },
}
