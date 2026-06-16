import { assetsHelper } from "../../utils/assets";

export class CategoriaModel {
  id: number | null;
  nome: string;
  urlImagem: string;
  imagemUrlCompleta: string;

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null;
    this.nome = data.nome || "";
    this.urlImagem = data.urlImagem || "";
    this.imagemUrlCompleta = assetsHelper.getCategoriaImage(data.urlImagem);
  }

  static fromApi(data: Record<string, any>): CategoriaModel {
    return new CategoriaModel(data);
  }
}