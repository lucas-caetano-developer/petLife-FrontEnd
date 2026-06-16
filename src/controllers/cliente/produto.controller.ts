import { produtoService } from '../../services/cliente/produto.service'
import { ProdutoModel } from '../../models/cliente/produto.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class ProdutoController {
  static async search(filters: Record<string, any> = {}) {
    try {
      const safeFilters = { ...filters, status: 'ATIVO' }
      const response = await produtoService.search(safeFilters)
      return {
        success: true,
        data: response.map((item: any) => ProdutoModel.fromApi(item)),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async getById(produtoId: number | string) {
    try {
      const response = await produtoService.getById(produtoId)
      return { success: true, data: ProdutoModel.fromApi(response) }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}
