export class AnaliseDatasetModel {
  id: number
  nome: string
  dadosFaturamento: number[]
  dadosFaturamentoFormatado: string[]
  dadosQuantidade: number[]

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || 0
    this.nome = data.nome || 'Desconhecido'
    this.dadosFaturamento = Array.isArray(data.dadosFaturamento) ? data.dadosFaturamento : []
    this.dadosFaturamentoFormatado = Array.isArray(data.dadosFaturamentoFormatado)
      ? data.dadosFaturamentoFormatado
      : []
    this.dadosQuantidade = Array.isArray(data.dadosQuantidade) ? data.dadosQuantidade : []
  }
}

export class AnaliseComparativoModel {
  eixoX: string[]
  datasets: AnaliseDatasetModel[]

  constructor(data: Record<string, any> = {}) {
    this.eixoX = Array.isArray(data.eixoX) ? data.eixoX : []
    this.datasets = Array.isArray(data.datasets)
      ? data.datasets.map((ds: any) => new AnaliseDatasetModel(ds))
      : []
  }

  static fromApi(data: Record<string, any>): AnaliseComparativoModel {
    return new AnaliseComparativoModel(data)
  }
}

export class AnaliseRankingItemModel {
  id: number
  nome: string
  quantidade: number
  faturamento: number
  faturamentoFormatado: string

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || 0
    this.nome = data.nome || 'Desconhecido'
    this.quantidade = data.quantidade || 0
    this.faturamento = data.faturamento || 0
    this.faturamentoFormatado = data.faturamentoFormatado || 'R$ 0,00'
  }

  static fromApi(data: Record<string, any>): AnaliseRankingItemModel {
    return new AnaliseRankingItemModel(data)
  }
}

export class FiltroCategoriaModel {
  id: number
  nome: string

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || 0
    this.nome = data.nome || ''
  }
}

export class FiltroProdutoModel {
  id: number
  nome: string
  status: string
  categorias: FiltroCategoriaModel[]

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || 0
    this.nome = data.nome || ''
    this.status = data.status || 'ATIVO'
    this.categorias = Array.isArray(data.categorias)
      ? data.categorias.map((c: any) => new FiltroCategoriaModel(c))
      : []
  }

  static fromApi(data: Record<string, any>): FiltroProdutoModel {
    return new FiltroProdutoModel(data)
  }
}
