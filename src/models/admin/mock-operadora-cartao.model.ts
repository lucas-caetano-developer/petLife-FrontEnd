import { normalizeCardNumber } from '../../utils/masks'

export class MockOperadoraCartaoModel {
  id: number | null
  bandeira: any
  bandeiraId: number | null
  numeroCartao: string
  nomeImpresso: string
  codigoSeguranca: string
  dataValidade: string
  limiteDisponivel: number
  statusCartao: string

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.bandeira = data.bandeira || null
    this.bandeiraId = data.bandeiraId || null
    this.numeroCartao = data.numeroCartao || ''
    this.nomeImpresso = data.nomeImpresso || ''
    this.codigoSeguranca = data.codigoSeguranca || ''
    this.dataValidade = data.dataValidade || ''
    this.limiteDisponivel = data.limiteDisponivel ?? 0
    this.statusCartao = data.statusCartao || ''
  }

  static fromApi(data: Record<string, any>): MockOperadoraCartaoModel {
    return new MockOperadoraCartaoModel(data)
  }

  static toPayload(formData: Record<string, any>) {
    return {
      bandeiraId: Number(formData.bandeiraId),
      numeroCartao: normalizeCardNumber(formData.numeroCartao),
      nomeImpresso: formData.nomeImpresso,
      codigoSeguranca: String(formData.codigoSeguranca || ''),
      dataValidade: formData.dataValidade,
      limiteDisponivel: Number(formData.limiteDisponivel || 0),
      statusCartao: formData.statusCartao,
    }
  }
}
