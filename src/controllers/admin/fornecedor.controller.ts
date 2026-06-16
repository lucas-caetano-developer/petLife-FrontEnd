import { fornecedorService } from '../../services/admin/fornecedor.service'
import { FornecedorAdminModel } from '../../models/admin/fornecedor.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class FornecedorController {
  static async list() {
    try {
      const response = await fornecedorService.list()
      return {
        success: true,
        data: response.map((item: any) => FornecedorAdminModel.fromApi(item)),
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
      const response = await fornecedorService.getById(id)
      return {
        success: true,
        data: FornecedorAdminModel.fromApi(response),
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
      const payload = FornecedorAdminModel.toPayload(formData)
      const response = await fornecedorService.create(payload)

      return {
        success: true,
        data: FornecedorAdminModel.fromApi(response),
        message: 'Fornecedor cadastrado com sucesso.',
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
      const payload = FornecedorAdminModel.toPayload(formData)
      const response = await fornecedorService.update(id, payload)

      return {
        success: true,
        data: FornecedorAdminModel.fromApi(response),
        message: 'Fornecedor atualizado com sucesso.',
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
      const response = await fornecedorService.remove(id)
      return {
        success: true,
        data: response,
        message: response.message || 'Fornecedor removido com sucesso.',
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