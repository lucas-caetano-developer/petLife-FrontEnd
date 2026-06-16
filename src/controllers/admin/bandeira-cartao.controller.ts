import { bandeiraCartaoService } from '@/services/admin/bandeira-cartao.service'
import { BandeiraCartaoAdminModel } from '../../models/admin/bandeira-cartao.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class BandeiraCartaoController {
  static async list() {
    try {
      const response = await bandeiraCartaoService.list()
      const payload = response.data || response
      const list = Array.isArray(payload) ? payload : []

      return {
        success: true,
        data: list.map((item: any) => BandeiraCartaoAdminModel.fromApi(item)),
      }
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      }
    }
  }

  static async getById(id: number | string) {
    try {
      const response = await bandeiraCartaoService.getById(id)
      const payload = response.data || response

      return {
        success: true,
        data: BandeiraCartaoAdminModel.fromApi(payload),
      }
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      }
    }
  }

  static async create(formData: Record<string, any>) {
    try {
      const payload = BandeiraCartaoAdminModel.toPayload(formData)
      const response = await bandeiraCartaoService.create(payload)
      const data = response.data || response

      return {
        success: true,
        data: BandeiraCartaoAdminModel.fromApi(data),
        message: 'Bandeira cadastrada com sucesso.',
      }
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      }
    }
  }

  static async update(id: number | string, formData: Record<string, any>) {
    try {
      const payload = BandeiraCartaoAdminModel.toPayload(formData)
      const response = await bandeiraCartaoService.update(id, payload)
      const data = response.data || response

      return {
        success: true,
        data: BandeiraCartaoAdminModel.fromApi(data),
        message: 'Bandeira atualizada com sucesso.',
      }
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      }
    }
  }

  static async remove(id: number | string) {
    try {
      const response = await bandeiraCartaoService.remove(id)
      const data = response.data || response

      return {
        success: true,
        data: data,
        message: data.message || 'Bandeira removida com sucesso.',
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
