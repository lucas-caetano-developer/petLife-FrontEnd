import { categoriaAdminService } from '../../services/admin/categoria.service'
import { CategoriaAdminModel } from '../../models/admin/categoria.model'
import { getApiErrorMessage } from '../../utils/http-errors'
import { generateUniqueFileName } from '../../utils/formatters'

export class CategoriaAdminController {
  static async list() {
    try {
      const response = await categoriaAdminService.list()
      return {
        success: true,
        data: response.map((item: any) => CategoriaAdminModel.fromApi(item)),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async getById(categoriaId: number | string) {
    try {
      const response = await categoriaAdminService.getById(categoriaId)
      return { success: true, data: CategoriaAdminModel.fromApi(response) }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async create(formData: Record<string, any>, imageFile?: File | null) {
    try {
      if (imageFile) {
        const novoNome = generateUniqueFileName(formData.nome, imageFile)
        if (novoNome) {
            const fileRenomeado = new File([imageFile], novoNome, {
              type: imageFile.type,
            })
            await categoriaAdminService.uploadImagem(fileRenomeado)
            formData.urlImagem = novoNome
        }
      }

      const payload = CategoriaAdminModel.toPayload(formData)
      const response = await categoriaAdminService.create(payload)
      return {
        success: true,
        data: CategoriaAdminModel.fromApi(response),
        message: 'Categoria cadastrada!',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async update(categoriaId: number | string, formData: Record<string, any>, imageFile?: File | null) {
    try {
      if (imageFile) {
        const novoNome = generateUniqueFileName(formData.nome, imageFile)
        if (novoNome) {
            const fileRenomeado = new File([imageFile], novoNome, {
              type: imageFile.type,
            })
            await categoriaAdminService.uploadImagem(fileRenomeado)
            formData.urlImagem = novoNome
        }
      }

      const payload = CategoriaAdminModel.toPayload(formData)
      const response = await categoriaAdminService.update(categoriaId, payload)
      return {
        success: true,
        data: CategoriaAdminModel.fromApi(response),
        message: 'Categoria atualizada!',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }

  static async remove(categoriaId: number | string) {
    try {
      const response = await categoriaAdminService.remove(categoriaId)
      return {
        success: true,
        data: response,
        message: response.message || 'Categoria removida com sucesso!',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error }
    }
  }
}