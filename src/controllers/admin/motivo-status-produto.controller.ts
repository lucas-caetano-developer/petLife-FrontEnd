import { motivoStatusProdutoService } from '../../services/admin/motivo-status-produto.service'
import { MotivoStatusProdutoModel } from '../../models/admin/motivo-status-produto.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class MotivoStatusProdutoController {
  static async list() {
    try {
      const response = await motivoStatusProdutoService.list()
      return {
        success: true,
        data: response.map((i: any) => MotivoStatusProdutoModel.fromApi(i)),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
  static async getById(id: number | string) {
    try {
      const response = await motivoStatusProdutoService.getById(id)
      return {
        success: true,
        data: MotivoStatusProdutoModel.fromApi(response),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
  static async create(formData: Record<string, any>) {
    try {
      const response = await motivoStatusProdutoService.create(
        MotivoStatusProdutoModel.toPayload(formData),
      )
      return {
        success: true,
        data: MotivoStatusProdutoModel.fromApi(response),
        message: 'Criado!',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
  static async update(id: number | string, formData: Record<string, any>) {
    try {
      const response = await motivoStatusProdutoService.update(
        id,
        MotivoStatusProdutoModel.toPayload(formData),
      )
      return {
        success: true,
        data: MotivoStatusProdutoModel.fromApi(response),
        message: 'Atualizado!',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
  static async remove(id: number | string) {
    try {
      const response = await motivoStatusProdutoService.remove(id)
      return {
        success: true,
        data: response,
        message: response.message || 'Removido!',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}