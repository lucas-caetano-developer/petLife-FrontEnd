export class GrupoPrecificacaoModel {
  id: number | null
  nome: string
  percentualMargem: number

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.nome = data.nome || ''
    this.percentualMargem = data.percentualMargem ?? 0
  }

  static fromApi(data: Record<string, any>): GrupoPrecificacaoModel {
    return new GrupoPrecificacaoModel(data)
  }

  static toPayload(formData: Record<string, any>) {
    return {
      nome: formData.nome,
      percentualMargem: Number(formData.percentualMargem || 0),
    }
  }
}
