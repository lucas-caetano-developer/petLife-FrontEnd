export class PedidoClienteModel {
  id: number | null;
  dataPedido: string | null;
  status: string;
  valorTotal: number;
  valorFrete: number;
  enderecoEntrega: any;
  itens: any[];
  historicoStatus: any[];
  pagamentos: any[];

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null;
    this.dataPedido = data.dataPedido || null;
    this.status = data.status || "";
    this.valorTotal = data.valorTotal !== undefined ? Number(data.valorTotal) : 0;
    this.valorFrete = data.valorFrete !== undefined ? Number(data.valorFrete) : 0;
    this.enderecoEntrega = data.enderecoEntrega || null;

    this.itens = Array.isArray(data.itens) ? data.itens : [];
    this.historicoStatus = Array.isArray(data.historicoStatus)
      ? data.historicoStatus
      : [];
    this.pagamentos = Array.isArray(data.pagamentos) ? data.pagamentos : [];
  }

  static fromApi(data: Record<string, any>): PedidoClienteModel {
    return new PedidoClienteModel(data);
  }
}