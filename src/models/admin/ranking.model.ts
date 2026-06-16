export class RankingModel {
  id: number | null;
  descricao: string;
  comprasNecessarias: number;

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null;
    this.descricao = data.descricao || "";
    this.comprasNecessarias = data.comprasNecessarias ?? 0;
  }

  static fromApi(data: Record<string, any>): RankingModel {
    return new RankingModel(data);
  }

  static toPayload(formData: Record<string, any> = {}) {
    return {
      descricao: formData.descricao,
      comprasNecessarias: Number(formData.comprasNecessarias || 0),
    };
  }
}