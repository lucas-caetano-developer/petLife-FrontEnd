export class TransacaoAdminModel {
  id: number
  pedidoId: number
  statusPedido: string
  dataTransacao: string
  metodo: string
  identificador: string
  valor: number
  valorFormatado: string

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || 0
    this.pedidoId = data.pedido?.id || 0
    this.statusPedido = data.pedido?.status || 'DESCONHECIDO'

    this.dataTransacao = data.pedido?.dataPedido || ''

    this.metodo = data.metodo || ''
    this.valor = data.valor !== undefined ? Number(data.valor) : 0
    this.valorFormatado = new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(this.valor)

    if (this.metodo === 'CARTAO_CREDITO' && data.cartao) {
      const bandeira = data.cartao.bandeira?.nome || 'Cartão'
      this.identificador = `${bandeira} - Final ${data.cartao.ultimos4}`
    } else if (this.metodo === 'CUPOM_TROCA' && data.cupomTroca) {
      this.identificador = data.cupomTroca.codigo
    } else if (this.metodo === 'CUPOM_PROMOCIONAL' && data.cupomPromocional) {
      this.identificador = data.cupomPromocional.codigo
    } else {
      this.identificador = 'N/A'
    }
  }

  static fromApi(data: Record<string, any>): TransacaoAdminModel {
    return new TransacaoAdminModel(data)
  }
}
