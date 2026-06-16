export class NotificacaoClienteModel {
  id: number | null
  clienteId: number | null
  codigo: 'PEDIDO' | 'TROCA' | 'SISTEMA' | 'PROMOCAO'
  titulo: string
  mensagem: string
  lida: boolean
  createdAt: string | null

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.clienteId = data.clienteId || null
    this.codigo = data.codigo || 'SISTEMA'
    this.titulo = data.titulo || ''
    this.mensagem = data.mensagem || ''
    this.lida = !!data.lida
    this.createdAt = data.createdAt || null
  }

  static fromApi(data: Record<string, any>): NotificacaoClienteModel {
    return new NotificacaoClienteModel(data)
  }

  get icone() {
    const icones: Record<string, string> = {
      PEDIDO: 'cart-icon',
      TROCA: 'refresh-icon',
      SISTEMA: 'bell-icon',
      PROMOCAO: 'tag-icon',
    }
    return icones[this.codigo] || 'bell-icon'
  }
}
