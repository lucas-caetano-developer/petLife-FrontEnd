import { produtoAdminService } from '../../services/admin/produto.service'
import { ProdutoAdminModel } from '../../models/admin/produto.model'
import { getApiErrorMessage } from '../../utils/http-errors'
import { generateUniqueFileName } from '../../utils/formatters'

export class ProdutoAdminController {
  static async search(filters: Record<string, any> = {}) {
    try {
      const response = await produtoAdminService.search(filters)
      const payload = response.data || response // Previne quebra de interceptor Axios

      // Extrai a lista corretamente, esteja ela solta ou dentro de "data"
      const list = Array.isArray(payload.data)
        ? payload.data
        : Array.isArray(payload)
          ? payload
          : []

      const meta = payload.meta || null

      return {
        success: true,
        data: list.map((item: any) => ProdutoAdminModel.fromApi(item)),
        meta, // Repassa a paginação
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async getById(produtoId: number | string) {
    try {
      const response = await produtoAdminService.getById(produtoId)
      return { success: true, data: ProdutoAdminModel.fromApi(response) }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async create(formData: Record<string, any>, imageFile?: File | null) {
    try {
      if (!imageFile) throw new Error('A imagem do produto é obrigatória.')

      const novoNome = generateUniqueFileName(formData.nome, imageFile)
      if (novoNome) {
        const fileRenomeado = new File([imageFile], novoNome, {
          type: imageFile.type,
        })
        await produtoAdminService.uploadImagem(fileRenomeado)
        formData.urlImagem = novoNome
      }

      const payload = ProdutoAdminModel.toCreatePayload(formData)
      const response = await produtoAdminService.create(payload)
      return {
        success: true,
        data: ProdutoAdminModel.fromApi(response),
        message: 'Produto cadastrado!',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async update(
    produtoId: number | string,
    formData: Record<string, any>,
    imageFile?: File | null,
  ) {
    try {
      if (imageFile) {
        const novoNome = generateUniqueFileName(formData.nome, imageFile)
        if (novoNome) {
          const fileRenomeado = new File([imageFile], novoNome, {
            type: imageFile.type,
          })
          await produtoAdminService.uploadImagem(fileRenomeado)
          formData.urlImagem = novoNome
        }
      }

      const payload = ProdutoAdminModel.toUpdatePayload(formData)
      const response = await produtoAdminService.update(produtoId, payload)
      return {
        success: true,
        data: ProdutoAdminModel.fromApi(response),
        message: 'Produto atualizado!',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async changeStatus(produtoId: number | string, formData: Record<string, any>) {
    try {
      // Como o model não tinha toChangeStatusPayload no snippet anterior, mapemaos diretamente aqui
      // ou se você tiver adicionado no model, pode usar `ProdutoAdminModel.toChangeStatusPayload(formData)`
      const payload = {
        statusNovo: formData.statusNovo,
        motivoStatusProdutoId: Number(formData.motivoStatusProdutoId),
        justificativa: formData.justificativa,
      }

      const response = await produtoAdminService.changeStatus(produtoId, payload)
      return {
        success: true,
        data: ProdutoAdminModel.fromApi(response),
        message: 'Status alterado!',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}
