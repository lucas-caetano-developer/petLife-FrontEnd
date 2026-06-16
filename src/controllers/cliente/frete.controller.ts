import { freteClienteService } from '../../services/cliente/frete.service'
import { getApiErrorMessage } from '../../utils/http-errors'

export class FreteClienteController {
  static async calcular(cep: string) {
    try {
      const response = await freteClienteService.calcular(cep)
      const data = response.data || response
      return { success: true, data }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}
