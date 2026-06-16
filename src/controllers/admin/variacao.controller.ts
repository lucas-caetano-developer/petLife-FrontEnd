import { variacaoService } from '../../services/admin/variacao.service'
import { getApiErrorMessage } from '../../utils/http-errors'

export class VariacaoController {
  static async getDadosProdutoParaEstoque(produtoId: number | string) {
    try {
      // Não temos um Model dedicado pois é uma rota de apoio direto para a UI (Dropdowns)
      const response = await variacaoService.getDadosProdutoParaEstoque(produtoId)

      return {
        success: true,
        data: response,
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