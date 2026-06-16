import { carteiraClienteService } from '../../services/cliente/carteira.service'
import { MinhaCarteiraModel, CupomCarteiraModel } from '../../models/cliente/carteira.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class CarteiraClienteController {
  static async getMinhaCarteira() {
    try {
      const response = await carteiraClienteService.getMinhaCarteira()
      return { success: true, data: MinhaCarteiraModel.fromApi(response.data || response) }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async resgatarCupom(codigo: string) {
    try {
      const response = await carteiraClienteService.resgatarCupom(codigo)
      const data = response.data || response
      return {
        success: true,
        data: new CupomCarteiraModel(data, false),
        message: 'Cupom adicionado à sua carteira!',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async validarCupom(codigo: string) {
    try {
      const response = await carteiraClienteService.validarCupom(codigo)
      const data = response.data.data || response.data || response
      return {
        success: true,
        data: new CupomCarteiraModel(data, false),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}
