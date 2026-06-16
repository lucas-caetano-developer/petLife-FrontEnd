import { cartaoService } from '../../services/cliente/cartao.service'
import { CartaoModel } from '../../models/cliente/cartao.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class CartaoController {
  static async list() {
    try {
      const response = await cartaoService.list()
      return {
        success: true,
        data: response.map((item: any) => CartaoModel.fromApi(item)),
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
      const payload = CartaoModel.toPayload(formData)
      const response = await cartaoService.create(payload)

      return {
        success: true,
        data: CartaoModel.fromApi(response),
        message: 'Cartão cadastrado com sucesso.',
      }
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      }
    }
  }

  static async updatePreferencial(cartaoId: number | string, preferencial: boolean) {
    try {
      const response = await cartaoService.updatePreferencial(cartaoId, { preferencial })

      return {
        success: true,
        data: CartaoModel.fromApi(response),
        message: 'Preferência do cartão atualizada com sucesso.',
      }
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      }
    }
  }

  static async remove(cartaoId: number | string) {
    try {
      const response = await cartaoService.remove(cartaoId)
      return {
        success: true,
        data: response,
        message: response.message || 'Cartão removido com sucesso.',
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
