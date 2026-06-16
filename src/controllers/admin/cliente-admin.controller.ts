import { clienteAdminService } from '../../services/admin/cliente-admin.service'
import { ClienteAdminModel } from '../../models/admin/cliente-admin.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class ClienteAdminController {
  static async search(filters: Record<string, any> = {}) {
    try {
      const response = await clienteAdminService.search(filters)
      const payload = response.data || response // Previne quebra de interceptor Axios

      // Valida se o backend retornou com paginação { meta, data } ou um array direto
      const list = Array.isArray(payload.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : []
      const meta = payload.meta || null

      return {
        success: true,
        data: list.map((item: any) => ClienteAdminModel.fromApi(item)),
        meta, // Repassa a paginação para a tabela do frontend
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async getById(clienteId: number | string) {
    try {
      const response = await clienteAdminService.getById(clienteId)
      const payload = response.data || response

      return {
        success: true,
        data: ClienteAdminModel.fromApi(payload),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async activate(clienteId: number | string) {
    try {
      const response = await clienteAdminService.activate(clienteId)
      const payload = response.data || response

      return {
        success: true,
        data: ClienteAdminModel.fromApi(payload),
        message: 'Cliente ativado com sucesso.',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async inactivate(clienteId: number | string) {
    try {
      const response = await clienteAdminService.inactivate(clienteId)
      const payload = response.data || response

      return {
        success: true,
        data: ClienteAdminModel.fromApi(payload),
        message: 'Cliente inativado com sucesso.',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}
