import { produtoVisitadoService } from '../../services/cliente/produto-visitado.service'
import { ProdutoVisitadoModel } from '../../models/cliente/produto-visitado.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class ProdutoVisitadoController {
  static async registrar(produtoId: number) {
    try {
      await produtoVisitadoService.registrar(produtoId)
      return { success: true }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error) }
    }
  }

  static async listar() {
    try {
      const response = await produtoVisitadoService.listar()
      const data = response.data || []

      return {
        success: true,
        data: data.map((item: any) => ProdutoVisitadoModel.fromApi(item)),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error) }
    }
  }
}
