export class CupomCarteiraModel {
  id: number | null
  codigo: string
  valor: number
  isTroca: boolean
  tipoDesconto: 'FIXO' | 'PERCENTUAL'
  dataValidade: string | null
  valorFormatado: string

  constructor(data: Record<string, any> = {}, isTroca = false) {
    this.id = data.id || null
    this.codigo = data.codigo || ''
    this.valor = data.valor !== undefined ? Number(data.valor) : 0
    this.isTroca = isTroca

    this.tipoDesconto = isTroca ? 'FIXO' : data.tipoDesconto || 'FIXO'
    this.dataValidade = data.dataValidade || null

    this.valorFormatado =
      this.tipoDesconto === 'PERCENTUAL' ? `${this.valor}% OFF` : `R$ ${this.valor.toFixed(2)}`
  }
}

export class MinhaCarteiraModel {
  promocionais: CupomCarteiraModel[]
  trocas: CupomCarteiraModel[]

  constructor(data: Record<string, any> = {}) {
    this.promocionais = Array.isArray(data.promocionais)
      ? data.promocionais.map((p) => new CupomCarteiraModel(p, false))
      : []

    this.trocas = Array.isArray(data.trocas)
      ? data.trocas.map((t) => new CupomCarteiraModel(t, true))
      : []
  }

  static fromApi(data: Record<string, any>): MinhaCarteiraModel {
    return new MinhaCarteiraModel(data)
  }
}
