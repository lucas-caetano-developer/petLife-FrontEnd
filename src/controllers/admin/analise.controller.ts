import { analiseService } from '../../services/admin/analise.service'
import {
  AnaliseComparativoModel,
  AnaliseRankingItemModel,
  FiltroProdutoModel,
  FiltroCategoriaModel,
} from '../../models/admin/analise.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class AnaliseController {
  static async comparar(
    dataInicio: string,
    dataFim: string,
    agrupamento: 'SEMANA' | 'MES' | 'TRIMESTRE' | 'SEMESTRE' | 'ANO',
    tipo: 'PRODUTO' | 'CATEGORIA' | 'PRODUTO_POR_CATEGORIA',
    ids: number[],
    apenasExclusivos: boolean = false,
  ) {
    try {
      const idsString = ids.join(',')

      const response = await analiseService.comparar({
        dataInicio,
        dataFim,
        agrupamento,
        tipo,
        ids: idsString,
        apenasExclusivos,
      })

      const payload = response.data || response

      return {
        success: true,
        data: AnaliseComparativoModel.fromApi(payload.data || payload),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error) }
    }
  }

  static async ranking(
    dataInicio: string,
    dataFim: string,
    tipo: 'PRODUTO' | 'CATEGORIA' | 'PRODUTO_POR_CATEGORIA',
    metrica: 'QUANTIDADE' | 'FATURAMENTO',
    limite: number = 10,
    apenasExclusivos: boolean = false,
    ids: number[] = [],
  ) {
    try {
      const idsString = ids.length > 0 ? ids.join(',') : undefined

      const response = await analiseService.ranking({
        dataInicio,
        dataFim,
        tipo,
        metrica,
        limite,
        ids: idsString,
        apenasExclusivos,
      })

      const payload = response.data || response
      const rawData = Array.isArray(payload)
        ? payload
        : Array.isArray(payload.data)
          ? payload.data
          : []

      return {
        success: true,
        data: rawData.map((item: any) => AnaliseRankingItemModel.fromApi(item)),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error) }
    }
  }

  static async listarProdutosFiltro() {
    try {
      const response = await analiseService.listarProdutosParaFiltro()

      const payload = response.data || response
      const rawData = Array.isArray(payload)
        ? payload
        : Array.isArray(payload.data)
          ? payload.data
          : []

      return {
        success: true,
        data: rawData.map((item: any) => new FiltroProdutoModel(item)),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error) }
    }
  }

  static async listarCategoriasFiltro() {
    try {
      const response = await analiseService.listarCategoriasParaFiltro()

      const payload = response.data || response
      const rawData = Array.isArray(payload)
        ? payload
        : Array.isArray(payload.data)
          ? payload.data
          : []

      return {
        success: true,
        data: rawData.map((item: any) => new FiltroCategoriaModel(item)),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error) }
    }
  }
}
