export class AvaliacaoItemModel {
  id: number | null
  nota: number
  comentario: string
  data: string | null
  nomeCliente: string

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.nota = data.nota || 0
    this.comentario = data.comentario || ''
    this.data = data.data || null
    this.nomeCliente = data.nomeCliente || 'Cliente Anônimo'
  }
}

export class AvaliacaoResumoModel {
  produtoId: number | null
  mediaGeral: number
  totalAvaliacoes: number
  avaliacoes: AvaliacaoItemModel[]

  constructor(data: Record<string, any> = {}) {
    this.produtoId = data.produtoId || null
    this.mediaGeral = data.mediaGeral || 0
    this.totalAvaliacoes = data.totalAvaliacoes || 0
    this.avaliacoes = Array.isArray(data.avaliacoes)
      ? data.avaliacoes.map((a: any) => new AvaliacaoItemModel(a))
      : []
  }

  static fromApi(data: Record<string, any>): AvaliacaoResumoModel {
    return new AvaliacaoResumoModel(data)
  }
}

export class ProdutoRankingAvaliacaoModel {
  produtoId: number | null
  nomeProduto: string
  urlImagem: string
  mediaAvaliacoes: number
  totalAvaliacoes: number

  constructor(data: Record<string, any> = {}) {
    this.produtoId = data.produtoId || null
    this.nomeProduto = data.nomeProduto || 'Produto'
    this.urlImagem = data.urlImagem || ''
    this.mediaAvaliacoes = data.mediaAvaliacoes || 0
    this.totalAvaliacoes = data.totalAvaliacoes || 0
  }

  static fromApi(data: Record<string, any>): ProdutoRankingAvaliacaoModel {
    return new ProdutoRankingAvaliacaoModel(data)
  }
}
