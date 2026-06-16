import { normalizeCEP } from '../../utils/masks'

export class EnderecoModel {
  id: number | null
  nomeIdentificacao: string
  tipoEndereco: string
  tipoResidencia: string
  tipoLogradouro: string
  logradouro: string
  numero: string
  bairro: string
  cep: string
  observacoes: string
  cidade: any

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.nomeIdentificacao = data.nomeIdentificacao || ''
    this.tipoEndereco = data.tipoEndereco || ''
    this.tipoResidencia = data.tipoResidencia || ''
    this.tipoLogradouro = data.tipoLogradouro || ''
    this.logradouro = data.logradouro || ''
    this.numero = data.numero || ''
    this.bairro = data.bairro || ''
    this.cep = data.cep || ''
    this.observacoes = data.observacoes || ''
    this.cidade = data.cidade || null
  }

  static fromApi(data: Record<string, any>): EnderecoModel {
    return new EnderecoModel(data)
  }

  static toPayload(formData: Record<string, any> = {}) {
    return {
      nomePais: formData.nomePais,
      nomeCidade: formData.nomeCidade,
      nomeEstado: formData.nomeEstado,
      nomeIdentificacao: formData.nomeIdentificacao,
      tipoEndereco: formData.tipoEndereco,
      tipoResidencia: formData.tipoResidencia,
      tipoLogradouro: formData.tipoLogradouro,
      logradouro: formData.logradouro,
      numero: formData.numero,
      bairro: formData.bairro,
      cep: normalizeCEP(formData.cep),
      observacoes: formData.observacoes || null,
      salvarNaConta: formData.salvarNaConta !== undefined ? Boolean(formData.salvarNaConta) : true,
    }
  }
}
