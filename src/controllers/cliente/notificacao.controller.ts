import { notificacaoService } from '../../services/cliente/notificacao.service'
import { NotificacaoClienteModel } from '../../models/cliente/notificacao.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class NotificacaoController {
  static async list() {
    try {
      const response = await notificacaoService.list()
      const data = response.data || response || []

      return {
        success: true,
        data: data.map((n: any) => NotificacaoClienteModel.fromApi(n)),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error) }
    }
  }

  static async marcarComoLida(id: number) {
    try {
      const response = await notificacaoService.marcarComoLida(id)
      return {
        success: true,
        data: NotificacaoClienteModel.fromApi(response.data),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error) }
    }
  }

  static async marcarTodasComoLidas() {
    try {
      const response = await notificacaoService.marcarTodasComoLidas()
      return { success: true, message: response.data.message }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error) }
    }
  }
}
