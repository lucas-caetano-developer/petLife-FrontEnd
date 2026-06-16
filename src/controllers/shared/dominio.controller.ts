import { dominioService } from '../../services/shared/dominio.service'
import { DominioModel } from '../../models/shared/dominio.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class DominioController {
  static async getAll() {
    try {
      const response = await dominioService.getAll()
      return {
        success: true,
        data: DominioModel.fromApi(response),
      }
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      }
    }
  }
}
