import { pedidoAdminService } from '../../services/admin/pedido-admin.service'
import { PedidoAdminModel } from '../../models/admin/pedido-admin.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class PedidoAdminController {
  static async listAll() {
    try {
      const response = await pedidoAdminService.listAll()
      return { success: true, data: response.map((i: any) => PedidoAdminModel.fromApi(i)) }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async getById(id: number | string) {
    try {
      const response = await pedidoAdminService.getById(id)
      return { success: true, data: PedidoAdminModel.fromApi(response) }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async updateStatus(id: number | string, formData: Record<string, any>) {
    try {
      const payload = PedidoAdminModel.toUpdateStatusPayload(formData)
      const response = await pedidoAdminService.updateStatus(id, payload)
      return { success: true, data: response, message: 'Status do pedido atualizado.' }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}