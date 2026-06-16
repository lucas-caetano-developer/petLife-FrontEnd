import { vitrineService } from '../../services/cliente/vitrine.service'
import { VitrineProdutoModel, VitrineDetalheProdutoModel } from '../../models/cliente/vitrine.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class VitrineController {
  static async listar(filters: Record<string, any> = {}) {
    try {
      const response = await vitrineService.listar(filters)

      const payload = response.data || response
      const rawData = Array.isArray(payload)
        ? payload
        : Array.isArray(payload.data)
          ? payload.data
          : []

      return {
        success: true,
        meta: response.meta || payload.meta || {},
        data: rawData.map((item: any) => VitrineProdutoModel.fromApi(item)),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async detalhes(produtoId: number | string) {
    try {
      const response = await vitrineService.getDetalhes(produtoId)
      const payload = response.data || response

      return {
        success: true,
        data: VitrineDetalheProdutoModel.fromApi(payload),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}
