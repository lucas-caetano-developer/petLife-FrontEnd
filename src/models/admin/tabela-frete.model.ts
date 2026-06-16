import { onlyNumbers } from "../../utils/masks";

export class TabelaFreteAdminModel {
  id: number | null;
  cepInicial: string;
  cepFinal: string;
  estado: string;
  valor: number;
  prazoDias: number;

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null;
    this.cepInicial = data.cepInicial || "";
    this.cepFinal = data.cepFinal || "";
    this.estado = data.estado || "";
    this.valor = data.valor !== undefined ? Number(data.valor) : 0;
    this.prazoDias = data.prazoDias ?? 0;
  }

  static fromApi(data: Record<string, any>): TabelaFreteAdminModel {
    return new TabelaFreteAdminModel(data);
  }

  static toPayload(formData: Record<string, any> = {}) {
    return {
      cepInicial: onlyNumbers(formData.cepInicial),
      cepFinal: onlyNumbers(formData.cepFinal),
      estado: formData.estado,
      valor: Number(formData.valor),
      prazoDias: Number(formData.prazoDias),
    };
  }
}