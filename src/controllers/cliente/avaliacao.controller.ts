import { avaliacaoService } from '../../services/cliente/avaliacao.service'
import {
  AvaliacaoResumoModel,
  ProdutoRankingAvaliacaoModel,
} from '../../models/cliente/avaliacao.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class AvaliacaoController {
  static async avaliar(produtoId: number, pedidoId: number, nota: number, comentario: string = '') {
    try {
      const payload = { produtoId, pedidoId, nota, comentario }
      const response = await avaliacaoService.avaliar(payload)
      const data = response.data || response

      return {
        success: true,
        message: data.message || 'Avaliação enviada com sucesso!',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error) }
    }
  }

  static async listarMelhores() {
    try {
      const response = await avaliacaoService.listarMelhores()
      
      const payload = response.data || response
      const rawData = Array.isArray(payload)
        ? payload
        : Array.isArray(payload.data)
          ? payload.data
          : []

      return {
        success: true,
        data: rawData.map((item: any) => ProdutoRankingAvaliacaoModel.fromApi(item)),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error) }
    }
  }

  static async listarPorProduto(produtoId: number) {
    try {
      const response = await avaliacaoService.listarPorProduto(produtoId)
      const data = response.data || response

      return {
        success: true,
        data: AvaliacaoResumoModel.fromApi(data),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error) }
    }
  }
}
