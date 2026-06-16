import { assetsHelper } from '../../utils/assets'

export class ProdutoAdminModel {
  id: number | null
  codigo: string
  grupoPrecificacaoId: number | null
  grupoPrecificacao: any
  nome: string
  descricao: string
  urlImagem: string
  imagemUrlCompleta: string
  cor: string
  material: string
  tipoPet: string
  codigoBarras: string
  controlaValidade: boolean
  status: string
  categorias: any[]
  historicoStatus: any[]

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.codigo = data.codigo || ''
    this.grupoPrecificacaoId = data.grupoPrecificacaoId || null
    this.grupoPrecificacao = data.grupoPrecificacao || null
    this.nome = data.nome || ''
    this.descricao = data.descricao || ''
    this.urlImagem = data.urlImagem || ''
    this.imagemUrlCompleta = assetsHelper.getProdutoImage(data.urlImagem)
    this.cor = data.cor || ''
    this.material = data.material || ''
    this.tipoPet = data.tipoPet || ''
    this.codigoBarras = data.codigoBarras || ''
    this.controlaValidade = Boolean(data.controlaValidade)
    this.status = data.status || ''
    this.categorias = Array.isArray(data.categorias) ? data.categorias : []
    this.historicoStatus = Array.isArray(data.historicoStatus) ? data.historicoStatus : []
  }

  static fromApi(data: Record<string, any>): ProdutoAdminModel {
    return new ProdutoAdminModel(data)
  }

  static toCreatePayload(formData: Record<string, any> = {}) {
    return {
      grupoPrecificacaoId: Number(formData.grupoPrecificacaoId),
      nome: formData.nome,
      descricao: formData.descricao,
      urlImagem: formData.urlImagem,
      cor: formData.cor,
      material: formData.material,
      tipoPet: formData.tipoPet,
      codigoBarras: formData.codigoBarras,
      controlaValidade: Boolean(formData.controlaValidade),
      categoriaIds: Array.isArray(formData.categoriaIds) ? formData.categoriaIds.map(Number) : [],
    }
  }

  static toUpdatePayload(formData: Record<string, any> = {}) {
    return this.toCreatePayload(formData)
  }
}
