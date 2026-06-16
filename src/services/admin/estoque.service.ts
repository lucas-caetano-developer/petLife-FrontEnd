import { api } from '../api'

export const estoqueService = {
  registrarEntrada(payload: Record<string, any>) {
    return api.post('/estoque/entrada', payload)
  },
  consultarAvancado(filters: Record<string, any> = {}) {
    return api.get('/estoque/avancado', { params: filters })
  },
  listarMovimentacoes(filters: Record<string, any> = {}) {
    return api.get('/estoque/movimentacoes', { params: filters })
  },
}
