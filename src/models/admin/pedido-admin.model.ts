export class PedidoAdminModel {
  id: number | null
  clienteId: number | null
  cliente: any
  dataPedido: string | null
  status: string
  valorTotal: number
  valorFrete: number
  enderecoEntrega: any
  itens: any[]
  historicoStatus: any[]
  pagamentos: any[]

  solicitacoesTroca: any[]

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.clienteId = data.clienteId || null
    this.cliente = data.cliente || null
    this.dataPedido = data.dataPedido || null
    this.status = data.status || ''
    this.valorTotal = data.valorTotal !== undefined ? Number(data.valorTotal) : 0
    this.valorFrete = data.valorFrete !== undefined ? Number(data.valorFrete) : 0

    this.enderecoEntrega = data.enderecoEntrega || null
    this.itens = Array.isArray(data.itens) ? data.itens : []
    this.historicoStatus = Array.isArray(data.historicoStatus) ? data.historicoStatus : []
    this.pagamentos = Array.isArray(data.pagamentos) ? data.pagamentos : []

    this.solicitacoesTroca = Array.isArray(data.solicitacoesTroca) ? data.solicitacoesTroca : []
  }

  static fromApi(data: Record<string, any>): PedidoAdminModel {
    return new PedidoAdminModel(data)
  }

  static toUpdateStatusPayload(formData: Record<string, any> = {}) {
    return {
      statusNovo: formData.statusNovo || formData.status,
      observacao:
        formData.observacao ||
        `Status alterado manualmente para ${formData.statusNovo || formData.status}`,
    }
  }
}
