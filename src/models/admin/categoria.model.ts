import { assetsHelper } from '../../utils/assets'

export class CategoriaAdminModel {
  id: number | null
  nome: string
  urlImagem: string
  imagemUrlCompleta: string

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.nome = data.nome || ''
    this.urlImagem = data.urlImagem || ''
    this.imagemUrlCompleta = assetsHelper.getCategoriaImage(data.urlImagem)
  }

  static fromApi(data: Record<string, any>): CategoriaAdminModel {
    return new CategoriaAdminModel(data)
  }

  static toPayload(formData: Record<string, any>) {
    return {
      nome: formData.nome,
      urlImagem: formData.urlImagem,
    }
  }
}
