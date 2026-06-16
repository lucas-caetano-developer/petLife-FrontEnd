export class UsuarioModel {
  id: number | null;
  codigo: string;
  nome: string;
  email: string;
  tipo: string;
  status: string;

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null;
    this.codigo = data.codigo || "";
    this.nome = data.nome || "";
    this.email = data.email || "";
    this.tipo = data.tipo || "";
    this.status = data.status || "";
  }

  static fromApi(data: Record<string, any>): UsuarioModel {
    return new UsuarioModel(data);
  }
}