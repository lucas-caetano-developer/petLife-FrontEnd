export class BandeiraCartaoAdminModel {
  id: number | null
  nome: string
  createdAt: string | null

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.nome = data.nome || ''
    this.createdAt = data.createdAt || null
  }

  static fromApi(data: Record<string, any>): BandeiraCartaoAdminModel {
    return new BandeiraCartaoAdminModel(data)
  }

  static toPayload(formData: Record<string, any>) {
    return {
      nome: formData.nome,
    }
  }
}
