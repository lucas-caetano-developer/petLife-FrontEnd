import { carrinhoService } from '../../services/cliente/carrinho.service'
import { CarrinhoModel } from '../../models/cliente/carrinho.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class CarrinhoController {
  static async get() {
    try {
      const response = await carrinhoService.get()
      const payload = response.data || response

      return {
        success: true,
        data: CarrinhoModel.fromApi(payload.carrinho),
        notificacoes: payload.notificacoes || [],
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async addItem(formData: Record<string, any>) {
    try {
      const input = {
        variacaoId: Number(formData.variacaoId),
        quantidade: Number(formData.quantidade),
      }
      const response = await carrinhoService.addItem(input)
      const payload = response.data || response

      return {
        success: true,
        data: CarrinhoModel.fromApi(payload.carrinho),
        notificacoes: payload.notificacoes || [],
        message: 'Item adicionado ao carrinho.',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async updateItem(itemId: number | string, quantidade: number | string) {
    try {
      const input = { quantidade: Number(quantidade) }
      const response = await carrinhoService.updateItem(itemId, input)
      const payload = response.data || response

      return {
        success: true,
        data: CarrinhoModel.fromApi(payload.carrinho),
        notificacoes: payload.notificacoes || [],
        message: 'Quantidade atualizada.',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async removeItem(itemId: number | string) {
    try {
      const response = await carrinhoService.removeItem(itemId)
      const payload = response.data || response

      return {
        success: true,
        data: CarrinhoModel.fromApi(payload.carrinho),
        notificacoes: payload.notificacoes || [],
        message: 'Item removido do carrinho.',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}
