export class MotivoStatusProdutoModel {
  id: number | null
  tipoEvento: string
  categoria: string
  descricao: string

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.tipoEvento = data.tipoEvento || ''
    this.categoria = data.categoria || ''
    this.descricao = data.descricao || ''
  }

  static fromApi(data: Record<string, any>): MotivoStatusProdutoModel {
    return new MotivoStatusProdutoModel(data)
  }

  static toPayload(formData: Record<string, any>) {
    return {
      tipoEvento: formData.tipoEvento,
      categoria: formData.categoria,
      descricao: formData.descricao,
    }
  }
}
