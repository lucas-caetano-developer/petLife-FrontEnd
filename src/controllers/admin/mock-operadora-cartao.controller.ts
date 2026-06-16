import { mockOperadoraCartaoService } from "../../services/admin/mock-operadora-cartao.service";
import { MockOperadoraCartaoModel } from "../../models/admin/mock-operadora-cartao.model";
import { getApiErrorMessage } from "../../utils/http-errors";

export class MockOperadoraCartaoController {
  static async list() {
    try {
      const response = await mockOperadoraCartaoService.list();
      return {
        success: true,
        data: response.map((item: any) => MockOperadoraCartaoModel.fromApi(item)),
      };
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      };
    }
  }

  static async getById(mockOperadoraCartaoId: number | string) {
    try {
      const response = await mockOperadoraCartaoService.getById(
        mockOperadoraCartaoId,
      );
      return {
        success: true,
        data: MockOperadoraCartaoModel.fromApi(response),
      };
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      };
    }
  }

  static async create(formData: Record<string, any>) {
    try {
      const payload = MockOperadoraCartaoModel.toPayload(formData);
      const response = await mockOperadoraCartaoService.create(payload);

      return {
        success: true,
        data: MockOperadoraCartaoModel.fromApi(response),
        message: "Registro cadastrado com sucesso.",
      };
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      };
    }
  }

  static async update(mockOperadoraCartaoId: number | string, formData: Record<string, any>) {
    try {
      const payload = MockOperadoraCartaoModel.toPayload(formData);
      const response = await mockOperadoraCartaoService.update(
        mockOperadoraCartaoId,
        payload,
      );

      return {
        success: true,
        data: MockOperadoraCartaoModel.fromApi(response),
        message: "Registro atualizado com sucesso.",
      };
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      };
    }
  }

  static async remove(mockOperadoraCartaoId: number | string) {
    try {
      const response = await mockOperadoraCartaoService.remove(
        mockOperadoraCartaoId,
      );
      return {
        success: true,
        data: response,
        message: response.message || "Registro removido com sucesso.",
      };
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error),
        error,
      };
    }
  }
}