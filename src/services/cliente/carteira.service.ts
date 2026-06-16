import { api } from '../api'

export const carteiraClienteService = {
  getMinhaCarteira() {
    return api.get('/carteira')
  },
  resgatarCupom(codigo: string) {
    return api.post('/carteira/resgatar', { codigo })
  },

  validarCupom(codigo: string) {
    return api.get(`/carteira/validar/${codigo}`)
  },
}
