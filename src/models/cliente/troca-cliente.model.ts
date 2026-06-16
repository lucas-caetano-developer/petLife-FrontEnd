export class TrocaClienteModel {
  id: number | null
  pedidoId: number | null
  status: string
  dataSolicitacao: string | null
  pedido: any
  itensParaTroca: any[]
  novoPedidoId: number | null

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.pedidoId = data.pedidoId || null
    this.status = data.status || ''
    this.dataSolicitacao = data.dataSolicitacao || null
    this.pedido = data.pedido || null
    this.itensParaTroca = Array.isArray(data.itensParaTroca) ? data.itensParaTroca : []
    this.novoPedidoId = data.novoPedidoId || null
  }

  static fromApi(data: Record<string, any>): TrocaClienteModel {
    return new TrocaClienteModel(data)
  }

  static toSolicitarPayload(formData: Record<string, any> = {}) {
    return {
      pedidoId: Number(formData.pedidoId),
      itens: Array.isArray(formData.itens)
        ? formData.itens.map((i: Record<string, any>) => ({
            pedidoItemId: Number(i.pedidoItemId),
            quantidade: Number(i.quantidade),
            motivo: i.motivo,
          }))
        : [],
    }
  }
}
