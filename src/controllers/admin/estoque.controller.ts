import { estoqueService } from '../../services/admin/estoque.service'
import { EstoqueEntradaModel, EstoqueAvancadoModel } from '../../models/admin/estoque.model'
import { MovimentacaoEstoqueModel } from '../../models/admin/movimentacao-estoque.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class EstoqueController {
  static async registrarEntrada(formData: Record<string, any>) {
    try {
      const payload = EstoqueEntradaModel.toPayload(formData)
      const response = await estoqueService.registrarEntrada(payload)

      return {
        success: true,
        data: response,
        message: 'Lote de estoque registrado com sucesso.',
      }
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      }
    }
  }

  static async consultarAvancado(filters: Record<string, any> = {}) {
    try {
      const response = await estoqueService.consultarAvancado(filters)

      return {
        success: true,
        meta: response.meta,
        data: response.data.map((item: any) => EstoqueAvancadoModel.fromApi(item)),
      }
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      }
    }
  }

  static async listarMovimentacoes(filters: Record<string, any> = {}) {
    try {
      const response = await estoqueService.listarMovimentacoes(filters)
      const payload = response.data || response

      // CORREÇÃO AQUI: Verifica de forma segura se a lista está em payload.data ou solta no payload
      const list = Array.isArray(payload.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : []

      return {
        success: true,
        data: list.map((item: any) => MovimentacaoEstoqueModel.fromApi(item)),
        meta: payload.meta || null,
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}
