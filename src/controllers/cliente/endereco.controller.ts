import { enderecoService } from '../../services/cliente/endereco.service'
import { EnderecoModel } from '../../models/cliente/endereco.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class EnderecoController {
  static async list() {
    try {
      const response = await enderecoService.list()
      return {
        success: true,
        data: response.map((item: any) => EnderecoModel.fromApi(item)),
      }
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      }
    }
  }

  static async create(formData: Record<string, any>) {
    try {
      const payload = EnderecoModel.toPayload(formData)
      const response = await enderecoService.create(payload)

      return {
        success: true,
        data: EnderecoModel.fromApi(response),
        message: 'Endereço cadastrado com sucesso.',
      }
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      }
    }
  }

  static async update(enderecoId: number | string, formData: Record<string, any>) {
    try {
      const payload = EnderecoModel.toPayload(formData)
      const response = await enderecoService.update(enderecoId, payload)

      return {
        success: true,
        data: EnderecoModel.fromApi(response),
        message: 'Endereço atualizado com sucesso.',
      }
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      }
    }
  }

  static async remove(enderecoId: number | string) {
    try {
      const response = await enderecoService.remove(enderecoId)
      return {
        success: true,
        data: response,
        message: response.message || 'Endereço removido com sucesso.',
      }
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      }
    }
  }
}