import { api } from '../api'

export const pedidoClienteService = {
  listMy() {
    return api.get('/pedidos/meus')
  },

  getMyById(id: number | string) {
    return api.get(`/pedidos/meus/${id}`)
  },

  cancelar(id: number | string) {
    return api.patch(`/pedidos/meus/${id}/cancelar`)
  },
}
