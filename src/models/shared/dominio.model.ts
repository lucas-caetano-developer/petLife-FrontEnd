export class DominioModel {
  generos: any[]
  tiposEndereco: any[]
  tiposTelefone: any[]
  tiposResidencia: any[]
  tiposLogradouro: any[]
  bandeirasCartao: any[]
  rankings: any[]
  paises: any[]
  estados: any[]
  tiposPet: any[]
  tiposEventoProduto: any[]
  categoriasMotivoStatus: any[]
  statusGeral: any[]
  gruposPrecificacao: any[]
  categoriasProduto: any[]
  tamanhos: any[]
  volumes: any[]

  constructor(data: Record<string, any> = {}) {
    this.generos = data.generos || []
    this.tiposEndereco = data.tiposEndereco || []
    this.tiposTelefone = data.tiposTelefone || []
    this.tiposResidencia = data.tiposResidencia || []
    this.tiposLogradouro = data.tiposLogradouro || []
    this.bandeirasCartao = data.bandeirasCartao || []
    this.rankings = data.rankings || []
    this.paises = data.paises || []
    this.estados = data.estados || []

    this.tiposPet = data.tiposPet || []
    this.tiposEventoProduto = data.tiposEventoProduto || []
    this.categoriasMotivoStatus = data.categoriasMotivoStatus || []
    this.statusGeral = data.statusGeral || []
    this.gruposPrecificacao = data.gruposPrecificacao || []
    this.categoriasProduto = data.categoriasProduto || []
    this.tamanhos = data.tamanhos || []
    this.volumes = data.volumes || []
  }

  static fromApi(data: Record<string, any>): DominioModel {
    return new DominioModel(data)
  }
}
