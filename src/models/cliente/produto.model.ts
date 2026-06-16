import { assetsHelper } from '../../utils/assets'

export class ProdutoModel {
  id: number | null
  codigo: string
  nome: string
  descricao: string
  urlImagem: string
  imagemUrlCompleta: string
  cor: string
  material: string
  tipoPet: string
  status: string
  categorias: any[]

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.codigo = data.codigo || ''
    this.nome = data.nome || ''
    this.descricao = data.descricao || ''
    this.urlImagem = data.urlImagem || ''
    this.imagemUrlCompleta = assetsHelper.getProdutoImage(data.urlImagem)
    this.cor = data.cor || ''
    this.material = data.material || ''
    this.tipoPet = data.tipoPet || ''
    this.status = data.status || ''
    this.categorias = Array.isArray(data.categorias) ? data.categorias : []
  }

  static fromApi(data: Record<string, any>): ProdutoModel {
    return new ProdutoModel(data)
  }
}
