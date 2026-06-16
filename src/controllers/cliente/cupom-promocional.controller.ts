import { cupomPromocionalClienteService } from '../../services/cliente/cupom-promocional.service'
import { CupomPromocionalClienteModel } from '../../models/cliente/cupom-promocional.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class CupomPromocionalClienteController {
  static async listAll() {
    try {
      const response = await cupomPromocionalClienteService.list()
      return {
        success: true,
        data: response.map((i: any) => CupomPromocionalClienteModel.fromApi(i)),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}
