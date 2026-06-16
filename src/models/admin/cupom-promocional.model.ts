export class CupomPromocionalAdminModel {
  id: number | null
  codigo: string
  tipoDesconto: 'FIXO' | 'PERCENTUAL'
  valor: number
  dataValidade: string | null
  ativo: boolean
  valorFormatado: string

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.codigo = data.codigo || ''
    this.tipoDesconto = data.tipoDesconto || 'FIXO'
    this.valor = data.valor !== undefined ? Number(data.valor) : 0
    this.dataValidade = data.dataValidade || null
    this.ativo = Boolean(data.ativo)

    this.valorFormatado =
      this.tipoDesconto === 'PERCENTUAL' ? `${this.valor}%` : `R$ ${this.valor.toFixed(2)}`
  }

  static fromApi(data: Record<string, any>): CupomPromocionalAdminModel {
    return new CupomPromocionalAdminModel(data)
  }

  static toPayload(formData: Record<string, any>) {
    return {
      codigo: formData.codigo,
      tipoDesconto: formData.tipoDesconto,
      valor: Number(formData.valor),
      dataValidade: formData.dataValidade || null,
      ativo: Boolean(formData.ativo),
    }
  }
}
