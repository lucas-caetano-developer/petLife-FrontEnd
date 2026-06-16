import { rankingService } from '../../services/admin/ranking.service'
import { RankingModel } from '../../models/admin/ranking.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class RankingController {
  static async list() {
    try {
      const response = await rankingService.list()
      return {
        success: true,
        data: response.map((item: any) => RankingModel.fromApi(item)),
      }
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      }
    }
  }

  static async getById(rankingId: number | string) {
    try {
      const response = await rankingService.getById(rankingId)
      return {
        success: true,
        data: RankingModel.fromApi(response),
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
      const payload = RankingModel.toPayload(formData)
      const response = await rankingService.create(payload)

      return {
        success: true,
        data: RankingModel.fromApi(response),
        message: 'Ranking cadastrado com sucesso.',
      }
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      }
    }
  }

  static async update(rankingId: number | string, formData: Record<string, any>) {
    try {
      const payload = RankingModel.toPayload(formData)
      const response = await rankingService.update(rankingId, payload)

      return {
        success: true,
        data: RankingModel.fromApi(response),
        message: 'Ranking atualizado com sucesso.',
      }
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      }
    }
  }

  static async remove(rankingId: number | string) {
    try {
      const response = await rankingService.remove(rankingId)
      return {
        success: true,
        data: response,
        message: response.message || 'Ranking removido com sucesso.',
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