import { checkoutService } from '../../services/cliente/checkout.service'
import { CheckoutModel } from '../../models/cliente/checkout.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class CheckoutClienteController {
  static async processar(formData: Record<string, any>) {
    try {
      const payload = CheckoutModel.toPayload(formData)
      const response = await checkoutService.processar(payload)
      return { success: true, data: response, message: 'Compra realizada com sucesso!' }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}