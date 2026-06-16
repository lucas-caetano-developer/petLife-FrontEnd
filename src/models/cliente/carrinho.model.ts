import { assetsHelper } from "../../utils/assets";

export class CarrinhoItemModel {
  id: number | null;
  variacaoId: number | null;
  quantidade: number;
  dataBloqueio: string | null;
  variacao: any;
  produtoNome: string;
  urlImagem: string;
  imagemUrlCompleta: string;
  precoUnitario: number;
  subtotal: number;

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null;
    this.variacaoId = data.variacaoId || null;
    this.quantidade = data.quantidade || 0;
    this.dataBloqueio = data.dataBloqueio || null;
    this.variacao = data.variacao || null;

    this.produtoNome = data.variacao?.produto?.nome || "Produto Indisponível";
    this.urlImagem = data.variacao?.produto?.urlImagem || "";
    this.imagemUrlCompleta = assetsHelper.getProdutoImage(
      data.variacao?.produto?.urlImagem,
    );
    this.precoUnitario = data.variacao?.saldo?.valorVendaAtual
      ? Number(data.variacao.saldo.valorVendaAtual)
      : 0;
    this.subtotal = this.precoUnitario * this.quantidade;
  }
}

export class CarrinhoModel {
  id: number | null;
  clienteId: number | null;
  itens: CarrinhoItemModel[];
  valorTotalItens: number;

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null;
    this.clienteId = data.clienteId || null;
    this.itens = Array.isArray(data.itens)
      ? data.itens.map((i) => new CarrinhoItemModel(i))
      : [];

    this.valorTotalItens = this.itens.reduce(
      (acc, item) => acc + item.subtotal,
      0,
    );
  }

  static fromApi(data: Record<string, any>): CarrinhoModel {
    return new CarrinhoModel(data);
  }
}