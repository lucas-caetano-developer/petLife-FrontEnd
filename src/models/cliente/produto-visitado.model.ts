export class ProdutoVisitadoModel {
  produtoId: number
  nomeProduto: string
  urlImagem: string
  quantidadeVisitas: number

  constructor(data: Record<string, any> = {}) {
    this.produtoId = data.produtoId || 0
    this.nomeProduto = data.nomeProduto || ''
    this.urlImagem = data.urlImagem || ''
    this.quantidadeVisitas = data.quantidadeVisitas || 0
  }

  static fromApi(data: Record<string, any>): ProdutoVisitadoModel {
    return new ProdutoVisitadoModel(data)
  }
}
