export class TrocaAdminModel {
  id: number | null;
  pedidoId: number | null;
  status: string;
  dataSolicitacao: string | null;
  pedido: any;
  itensParaTroca: any[];

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null;
    this.pedidoId = data.pedidoId || null;
    this.status = data.status || "";
    this.dataSolicitacao = data.dataSolicitacao || null;
    this.pedido = data.pedido || null; 
    this.itensParaTroca = Array.isArray(data.itensParaTroca) ? data.itensParaTroca : [];
  }

  static fromApi(data: Record<string, any>): TrocaAdminModel {
    return new TrocaAdminModel(data);
  }

  static toConcluirPayload(formData: Record<string, any> = {}) {
    return {
      status: formData.status, 
      itens: Array.isArray(formData.itens)
        ? formData.itens.map((i: Record<string, any>) => ({
            itemTrocaId: Number(i.itemTrocaId),
            voltarAoEstoque: Boolean(i.voltarAoEstoque),
          }))
        : [],
    };
  }
}