export class CupomPromocionalClienteModel {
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
    this.valor = Number(data.valor || 0)
    this.dataValidade = data.dataValidade || null
    this.ativo = Boolean(data.ativo)

    this.valorFormatado =
      this.tipoDesconto === 'PERCENTUAL' ? `${this.valor}%` : `R$ ${this.valor.toFixed(2)}`
  }

  static fromApi(data: Record<string, any>): CupomPromocionalClienteModel {
    return new CupomPromocionalClienteModel(data)
  }

  static fromApiList(data: Record<string, any>[] = []): CupomPromocionalClienteModel[] {
    return data.map((item) => new CupomPromocionalClienteModel(item))
  }
}
