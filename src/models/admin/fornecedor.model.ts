import { onlyNumbers } from '../../utils/masks'

export class FornecedorAdminModel {
  id: number | null
  razaoSocial: string
  nomeFantasia: string
  cnpj: string
  status: string
  createdAt: string | null

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.razaoSocial = data.razaoSocial || ''
    this.nomeFantasia = data.nomeFantasia || ''
    this.cnpj = data.cnpj || ''
    this.status = data.status || ''
    this.createdAt = data.createdAt || null
  }

  static fromApi(data: Record<string, any>): FornecedorAdminModel {
    return new FornecedorAdminModel(data)
  }

  static toPayload(formData: Record<string, any>) {
    return {
      razaoSocial: formData.razaoSocial,
      nomeFantasia: formData.nomeFantasia,
      cnpj: formData.cnpj ? onlyNumbers(formData.cnpj) : undefined,
      status: formData.status,
    }
  }
}
