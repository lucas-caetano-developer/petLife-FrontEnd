import { trocaClienteService } from '../../services/cliente/troca-cliente.service'
import { TrocaClienteModel } from '../../models/cliente/troca-cliente.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class TrocaClienteController {
  static async solicitar(formData: Record<string, any>) {
    try {
      const payload = TrocaClienteModel.toSolicitarPayload(formData)
      const response = await trocaClienteService.solicitar(payload)
      return {
        success: true,
        data: TrocaClienteModel.fromApi(response),
        novoPedidoId: response.novoPedidoId,
        message: 'Solicitação enviada para análise.',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}
