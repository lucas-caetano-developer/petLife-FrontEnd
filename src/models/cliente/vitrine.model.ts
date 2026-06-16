import { assetsHelper } from "../../utils/assets";

export class VitrineProdutoModel {
  id: number | null;
  nome: string;
  urlImagem: string;
  imagemUrlCompleta: string;
  categorias: any[];
  precoVenda: number | string;

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null;
    this.nome = data.nome || "";
    this.urlImagem = data.urlImagem || "";
    this.imagemUrlCompleta = assetsHelper.getProdutoImage(data.urlImagem);
    this.categorias = Array.isArray(data.categorias) ? data.categorias : [];
    this.precoVenda = data.precoVenda || "Sem stock";
  }

  static fromApi(data: Record<string, any>): VitrineProdutoModel {
    return new VitrineProdutoModel(data);
  }
}

export class VitrineDetalheProdutoModel {
  id: number | null;
  nome: string;
  urlImagem: string;
  imagemUrlCompleta: string;
  descricao: string;
  especificacoes: string;
  variacoes: any[];

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null;
    this.nome = data.nome || "";
    this.urlImagem = data.urlImagem || "";
    this.imagemUrlCompleta = assetsHelper.getProdutoImage(data.urlImagem);
    this.descricao = data.descricao || "";
    this.especificacoes = data.especificacoes || "";
    this.variacoes = Array.isArray(data.variacoes) ? data.variacoes : [];
  }

  static fromApi(data: Record<string, any>): VitrineDetalheProdutoModel {
    return new VitrineDetalheProdutoModel(data);
  }
}