export class ClienteAdminModel {
  id: number | null
  codigo: string
  nome: string
  email: string
  genero: string
  dataNascimento: string
  status: string
  ranking: any
  telefones: any[]
  enderecos: any[]
  createdAt: string | null

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.codigo = data.codigo || ''
    this.nome = data.nome || ''
    this.email = data.email || ''
    this.genero = data.genero || ''
    this.dataNascimento = data.dataNascimento || ''
    this.status = data.status || 'ATIVO'
    this.ranking = data.ranking || null
    this.telefones = Array.isArray(data.telefones) ? data.telefones : []
    this.enderecos = Array.isArray(data.enderecos) ? data.enderecos : []
    this.createdAt = data.createdAt || null
  }

  static fromApi(data: Record<string, any>): ClienteAdminModel {
    return new ClienteAdminModel(data)
  }
}
