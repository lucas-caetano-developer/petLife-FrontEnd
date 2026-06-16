import { api } from '../api'

export const freteClienteService = {
  calcular(cep: string) {
    const cepLimpo = cep.replace(/\D/g, '')
    return api.get(`/fretes/calcular/${cepLimpo}`)
  },
}
