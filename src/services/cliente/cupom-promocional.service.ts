import { api } from '../api'

export const cupomPromocionalClienteService = {
  list() {
    return api.get('/cupons')
  },
}
