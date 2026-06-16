import { EnderecoModel } from './endereco.model'
import { CartaoModel } from './cartao.model'

export class CheckoutModel {
  static toPayload(formData: Record<string, any> = {}) {
    const payload: any = {
      cupomPromocional: formData.cupomPromocional || undefined,
      cuponsTroca: formData.cuponsTroca || [],
    }

    if (formData.enderecoEntregaId) {
      payload.enderecoEntregaId = Number(formData.enderecoEntregaId)
    } else if (formData.enderecoEntregaNovo) {
      payload.enderecoEntregaNovo = EnderecoModel.toPayload(formData.enderecoEntregaNovo)
    }

    if (formData.enderecoCobrancaId) {
      payload.enderecoCobrancaId = Number(formData.enderecoCobrancaId)
    } else if (formData.enderecoCobrancaNovo) {
      payload.enderecoCobrancaNovo = EnderecoModel.toPayload(formData.enderecoCobrancaNovo)
    }

    if (formData.cartoes && formData.cartoes.length > 0) {
      payload.cartoes = formData.cartoes.map((cartao: any) => {
        const item: any = { valor: Number(cartao.valor) }

        if (cartao.cartaoCreditoId) {
          item.cartaoCreditoId = Number(cartao.cartaoCreditoId)
        } else if (cartao.cartaoNovo) {
          item.cartaoNovo = CartaoModel.toPayload(cartao.cartaoNovo)
        }

        return item
      })
    }

    return payload
  }
}
