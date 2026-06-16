import { api } from '../api'

export const notificacaoService = {
  list() {
    return api.get('/notificacoes')
  },
  marcarComoLida(id: number) {
    return api.patch(`/notificacoes/${id}/lida`)
  },
  marcarTodasComoLidas() {
    return api.patch('/notificacoes/todas-lidas')
  },
}
