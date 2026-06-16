import { normalizeCPF, normalizeCEP, normalizePhone, onlyNumbers } from '../../utils/masks'

function formatarDataParaAPI(data: string): string {
  if (!data) return ''
  if (data.includes('/')) {
    const [dia, mes, ano] = data.split('/')
    return `${ano}-${mes}-${dia}`
  }
  return data
}

export class ClienteModel {
  id: number | null
  codigo: string
  nome: string
  email: string
  genero: string
  dataNascimento: string
  cpf: string
  status: string
  ranking: any
  telefones: any[]
  enderecos: any[]
  cartoes: any[]

  constructor(data: Record<string, any> = {}) {
    this.id = data.id || null
    this.codigo = data.codigo || ''
    this.nome = data.nome || ''
    this.email = data.email || ''
    this.genero = data.genero || ''
    this.dataNascimento = data.dataNascimento || ''
    this.cpf = data.cpf || ''
    this.status = data.status || ''
    this.ranking = data.ranking || null
    this.telefones = Array.isArray(data.telefones) ? data.telefones : []
    this.enderecos = Array.isArray(data.enderecos) ? data.enderecos : []
    this.cartoes = Array.isArray(data.cartoes) ? data.cartoes : []
  }

  static fromApi(data: Record<string, any>): ClienteModel {
    return new ClienteModel(data)
  }

  static toCreatePayload(formData: Record<string, any> = {}) {
    return {
      nome: formData.nome,
      email: formData.email,
      senha: formData.senha,
      confirmarSenha: formData.confirmarSenha,
      genero: formData.genero,
      dataNascimento: formatarDataParaAPI(formData.dataNascimento),
      cpf: normalizeCPF(formData.cpf),
      telefone: {
        tipoTelefone: formData.tipoTelefone,
        ddd: normalizePhone(formData.ddd),
        numero: normalizePhone(formData.numeroTelefone),
      },
      enderecos: (formData.enderecos || []).map((item: Record<string, any>) => ({
        nomePais: item.nomePais,
        nomeCidade: item.nomeCidade,
        nomeEstado: item.nomeEstado,
        nomeIdentificacao: item.nomeIdentificacao,
        tipoEndereco: item.tipoEndereco,
        tipoResidencia: item.tipoResidencia,
        tipoLogradouro: item.tipoLogradouro,
        logradouro: item.logradouro,
        numero: item.numero,
        bairro: item.bairro,
        cep: normalizeCEP(item.cep),
        observacoes: item.observacoes || null,
        salvarNaConta: true,
      })),
      cartoes: (formData.cartoes || []).map((item: Record<string, any>) => ({
        bandeiraId: Number(item.bandeiraId),
        numeroCartao: onlyNumbers(item.numeroCartao),
        nomeImpresso: item.nomeImpresso,
        codigoSeguranca: String(item.codigoSeguranca || ''),
        dataValidade: item.dataValidade,
        preferencial: Boolean(item.preferencial),
        salvarNaConta: true,
      })),
    }
  }

  static toUpdatePayload(formData: Record<string, any> = {}) {
    return {
      nome: formData.nome,
      genero: formData.genero,

      dataNascimento: formatarDataParaAPI(formData.dataNascimento),

      telefone:
        formData.ddd || formData.numeroTelefone
          ? {
              tipoTelefone: formData.tipoTelefone,
              ddd: normalizePhone(formData.ddd),
              numero: normalizePhone(formData.numeroTelefone),
            }
          : undefined,
    }
  }
}
