import { trocaAdminService } from '../../services/admin/troca-admin.service'
import { TrocaAdminModel } from '../../models/admin/troca-admin.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class TrocaAdminController {
  static async listAll() {
    try {
      const response = await trocaAdminService.listAll()
      return { success: true, data: response.map((i: any) => TrocaAdminModel.fromApi(i)) }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async concluir(id: number | string, formData: Record<string, any>) {
    try {
      const payload = TrocaAdminModel.toConcluirPayload(formData)
      const response = await trocaAdminService.concluir(id, payload)
      return {
        success: true,
        data: response,
        message: response.message || 'Troca avaliada e processada.',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async getById(id: number | string) {
    try {
      const response = await trocaAdminService.getById(id)
      return { success: true, data: TrocaAdminModel.fromApi(response) }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}
