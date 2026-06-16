export class MovimentacaoEstoqueModel {
  id: number
  produtoNome: string
  tipo: string
  tipoBadge: { texto: string; cor: string }
  quantidade: number
  motivo: string
  dataMovimentacao: string
  dataHora: string

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || 0
    this.produtoNome = data.variacao?.produto?.nome || 'Produto Desconhecido'
    this.tipo = data.tipo || ''
    this.quantidade = Number(data.quantidade) || 0
    this.motivo = data.motivo || 'Sem justificativa'

    const dataObj = data.dataMovimentacao ? new Date(data.dataMovimentacao) : new Date()
    this.dataMovimentacao = dataObj.toLocaleDateString('pt-BR')
    this.dataHora = dataObj.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

    if (this.tipo === 'ENTRADA' || this.tipo === 'REENTRADA') {
      this.tipoBadge = { texto: this.tipo, cor: 'green' }
    } else if (this.tipo === 'SAIDA') {
      this.tipoBadge = { texto: 'SAÍDA', cor: 'red' }
    } else {
      this.tipoBadge = { texto: 'AJUSTE', cor: 'orange' }
    }
  }

  static fromApi(data: Record<string, any>): MovimentacaoEstoqueModel {
    return new MovimentacaoEstoqueModel(data)
  }
}
