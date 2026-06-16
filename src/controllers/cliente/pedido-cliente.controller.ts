import { pedidoClienteService } from '../../services/cliente/pedido-cliente.service'
import { PedidoClienteModel } from '../../models/cliente/pedido-cliente.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class PedidoClienteController {
  static async listMy() {
    try {
      const response = await pedidoClienteService.listMy()
      return { success: true, data: response.map((i: any) => PedidoClienteModel.fromApi(i)) }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async getMyById(id: number | string) {
    try {
      const response = await pedidoClienteService.getMyById(id)
      return { success: true, data: PedidoClienteModel.fromApi(response) }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async cancelar(id: number | string) {
    try {
      const response = await pedidoClienteService.cancelar(id)
      return {
        success: true,
        data: PedidoClienteModel.fromApi(response),
        message: 'Pedido cancelado. Cupons e estoque foram estornados com sucesso!',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}
