import { cupomPromocionalAdminService } from '../../services/admin/cupom-promocional.service'
import { CupomPromocionalAdminModel } from '../../models/admin/cupom-promocional.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class CupomPromocionalAdminController {
  static async listAll() {
    try {
      const response = await cupomPromocionalAdminService.list()
      return {
        success: true,
        data: response.map((i: any) => CupomPromocionalAdminModel.fromApi(i)),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async getById(id: number | string) {
    try {
      const response = await cupomPromocionalAdminService.getById(id)
      return { success: true, data: CupomPromocionalAdminModel.fromApi(response) }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async create(formData: Record<string, any>) {
    try {
      const payload = CupomPromocionalAdminModel.toPayload(formData)
      const response = await cupomPromocionalAdminService.create(payload)
      return {
        success: true,
        data: CupomPromocionalAdminModel.fromApi(response),
        message: 'Cupom promocional criado com sucesso.',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async update(id: number | string, formData: Record<string, any>) {
    try {
      const payload = CupomPromocionalAdminModel.toPayload(formData)
      const response = await cupomPromocionalAdminService.update(id, payload)
      return {
        success: true,
        data: CupomPromocionalAdminModel.fromApi(response),
        message: 'Cupom promocional atualizado.',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async remove(id: number | string) {
    try {
      const response = await cupomPromocionalAdminService.remove(id)
      return {
        success: true,
        data: response,
        message: response.message || 'Cupom removido.',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}
