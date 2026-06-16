import { api } from '../api'

export const transacaoAdminService = {
  getByCliente(clienteId: number | string) {
    return api.get(`/clientes/${clienteId}/transacoes`)
  },
}
