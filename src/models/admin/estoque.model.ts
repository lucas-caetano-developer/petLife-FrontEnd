export class LoteEntradaModel {
  id: number
  codigoEntrada: string
  fornecedor: string
  quantidade: number
  valorCusto: number
  valorCustoFormatado: string
  dataValidade: string
  dataRegistro: string

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || 0
    this.codigoEntrada = data.entradaEstoque?.codigo || 'N/A'
    this.fornecedor = data.entradaEstoque?.fornecedor?.nomeFantasia || 'Desconhecido'
    this.quantidade = Number(data.quantidade) || 0
    this.valorCusto = Number(data.valorCusto) || 0

    this.valorCustoFormatado = new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(this.valorCusto)

    this.dataValidade = data.dataValidade
      ? new Date(data.dataValidade).toLocaleDateString('pt-BR')
      : 'Sem Validade'

    this.dataRegistro = data.createdAt
      ? new Date(data.createdAt).toLocaleDateString('pt-BR')
      : 'N/A'
  }
}

export class EstoqueAvancadoModel {
  id: number | null
  produto: any
  tamanho: string | null
  volume: string | null
  saldo: any
  entradas: LoteEntradaModel[] 

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.produto = data.produto || null
    this.tamanho = data.tamanho || null
    this.volume = data.volume || null
    this.saldo = data.saldo || null

    this.entradas = Array.isArray(data.entradas)
      ? data.entradas.map((e) => new LoteEntradaModel(e))
      : []
  }

  static fromApi(data: Record<string, any>): EstoqueAvancadoModel {
    return new EstoqueAvancadoModel(data)
  }
}

export class EstoqueEntradaModel {
  static toPayload(formData: Record<string, any> = {}) {
    return {
      fornecedorId: Number(formData.fornecedorId),
      itens: (formData.itens || []).map((item: Record<string, any>) => ({
        produtoId: Number(item.produtoId),
        variacaoId: item.variacaoId ? Number(item.variacaoId) : undefined,
        tamanho: item.tamanho || undefined,
        volume: item.volume || undefined,
        quantidade: Number(item.quantidade),
        valorCusto: Number(item.valorCusto),
        dataValidade: item.dataValidade || undefined,
      })),
    }
  }
}
