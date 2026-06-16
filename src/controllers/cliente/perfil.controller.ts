import { clienteService } from '../../services/cliente/cliente.service'
import { ClienteModel } from '../../models/cliente/cliente.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class PerfilController {
  static async getMe() {
    try {
      const response = await clienteService.getMe()
      return {
        success: true,
        data: ClienteModel.fromApi(response),
      }
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      }
    }
  }

  static async updateMe(formData: Record<string, any>) {
    try {
      const payload = ClienteModel.toUpdatePayload(formData)
      const response = await clienteService.updateMe(payload)

      return {
        success: true,
        data: ClienteModel.fromApi(response),
        message: 'Perfil atualizado com sucesso.',
      }
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      }
    }
  }

  static async updatePassword(payload: Record<string, any>) {
    try {
      const response = await clienteService.updateMyPassword(payload)

      return {
        success: true,
        data: response,
        message: response.message || 'Senha alterada com sucesso.',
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