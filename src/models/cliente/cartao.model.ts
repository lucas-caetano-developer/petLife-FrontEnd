import { onlyNumbers } from '../../utils/masks'

export class CartaoModel {
  id: number | null
  bandeira: any
  nomeImpresso: string
  ultimos4: string
  dataValidade: string
  preferencial: boolean
  createdAt: string | null
  updatedAt: string | null

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.bandeira = data.bandeira || null
    this.nomeImpresso = data.nomeImpresso || ''
    this.ultimos4 = data.ultimos4 || ''
    this.dataValidade = data.dataValidade || ''
    this.preferencial = Boolean(data.preferencial)
    this.createdAt = data.createdAt || null
    this.updatedAt = data.updatedAt || null
  }

  static fromApi(data: Record<string, any>): CartaoModel {
    return new CartaoModel(data)
  }

  static toPayload(formData: Record<string, any> = {}) {
    return {
      bandeiraId: Number(formData.bandeiraId),
      numeroCartao: onlyNumbers(formData.numeroCartao),
      nomeImpresso: formData.nomeImpresso,
      codigoSeguranca: String(formData.codigoSeguranca || ''),
      dataValidade: formData.dataValidade,
      preferencial: Boolean(formData.preferencial),
      salvarNaConta: formData.salvarNaConta !== undefined ? Boolean(formData.salvarNaConta) : true,
    }
  }
}
