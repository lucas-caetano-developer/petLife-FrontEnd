import { grupoPrecificacaoService } from "../../services/admin/grupo-precificacao.service";
import { GrupoPrecificacaoModel } from "../../models/admin/grupo-precificacao.model";
import { getApiErrorMessage } from "../../utils/http-errors";

export class GrupoPrecificacaoController {
  static async list() {
    try {
      const response = await grupoPrecificacaoService.list();
      return {
        success: true,
        data: response.map((i: any) => GrupoPrecificacaoModel.fromApi(i)),
      };
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error };
    }
  }
  static async getById(id: number | string) {
    try {
      const response = await grupoPrecificacaoService.getById(id);
      return { success: true, data: GrupoPrecificacaoModel.fromApi(response) };
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error };
    }
  }
  static async create(formData: Record<string, any>) {
    try {
      const response = await grupoPrecificacaoService.create(
        GrupoPrecificacaoModel.toPayload(formData),
      );
      return {
        success: true,
        data: GrupoPrecificacaoModel.fromApi(response),
        message: "Criado!",
      };
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error };
    }
  }
  static async update(id: number | string, formData: Record<string, any>) {
    try {
      const response = await grupoPrecificacaoService.update(
        id,
        GrupoPrecificacaoModel.toPayload(formData),
      );
      return {
        success: true,
        data: GrupoPrecificacaoModel.fromApi(response),
        message: "Atualizado!",
      };
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error };
    }
  }
  static async remove(id: number | string) {
    try {
      const response = await grupoPrecificacaoService.remove(id);
      return {
        success: true,
        data: response,
        message: response.message || "Removido!",
      };
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error };
    }
  }
}