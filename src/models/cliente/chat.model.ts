export class ChatMensagemModel {
  id: number | string | null
  autor: 'USUARIO' | 'IA'
  mensagemTexto: string
  produtosSugeridosIds: number[]
  createdAt: string | null

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.autor = data.autor || 'USUARIO'
    this.createdAt = data.createdAt || new Date().toISOString()

    this.mensagemTexto = data.mensagemTexto || data.mensagem || ''

    this.produtosSugeridosIds = data.produtosSugeridosIds || []

    if (data.produtosSugeridos && Array.isArray(data.produtosSugeridos)) {
      this.produtosSugeridosIds = data.produtosSugeridos.map((p: any) => p.id)
    }
  }

  static fromApi(data: Record<string, any>): ChatMensagemModel {
    return new ChatMensagemModel(data)
  }

  get horaFormatada() {
    if (!this.createdAt) return ''
    return new Date(this.createdAt).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }
}
