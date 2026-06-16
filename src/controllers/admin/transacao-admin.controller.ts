import { transacaoAdminService } from '../../services/admin/transacao-admin.service'
import { TransacaoAdminModel } from '../../models/admin/transacao-admin.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class TransacaoAdminController {
  static async getByCliente(clienteId: number | string) {
    try {
      const response = await transacaoAdminService.getByCliente(clienteId)
      const payload = response.data || response

      const list = Array.isArray(payload) ? payload : []

      return {
        success: true,
        data: list.map((item: any) => TransacaoAdminModel.fromApi(item)),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}
