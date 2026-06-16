import { tabelaFreteAdminService } from '../../services/admin/tabela-frete.service'
import { TabelaFreteAdminModel } from '../../models/admin/tabela-frete.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class TabelaFreteAdminController {
  static async list() {
    try {
      const response = await tabelaFreteAdminService.list()
      return { success: true, data: response.map((i: any) => TabelaFreteAdminModel.fromApi(i)) }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async getById(id: number | string) {
    try {
      const response = await tabelaFreteAdminService.getById(id)
      return { success: true, data: TabelaFreteAdminModel.fromApi(response) }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async create(formData: Record<string, any>) {
    try {
      const payload = TabelaFreteAdminModel.toPayload(formData)
      const response = await tabelaFreteAdminService.create(payload)
      return {
        success: true,
        data: TabelaFreteAdminModel.fromApi(response),
        message: 'Regra criada com sucesso.',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async update(id: number | string, formData: Record<string, any>) {
    try {
      const payload = TabelaFreteAdminModel.toPayload(formData)
      const response = await tabelaFreteAdminService.update(id, payload)
      return {
        success: true,
        data: TabelaFreteAdminModel.fromApi(response),
        message: 'Regra atualizada com sucesso.',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async remove(id: number | string) {
    try {
      const response = await tabelaFreteAdminService.remove(id)
      return {
        success: true,
        data: response,
        message: response.message || 'Regra removida com sucesso.',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}