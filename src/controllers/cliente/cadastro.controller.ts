import { clienteService } from "../../services/cliente/cliente.service";
import { ClienteModel } from "../../models/cliente/cliente.model";
import { getApiErrorMessage } from "../../utils/http-errors";

export class CadastroController {
  static async register(formData: Record<string, any>) {
    try {
      const payload = ClienteModel.toCreatePayload(formData);
      const response = await clienteService.register(payload);

      return {
        success: true,
        data: response,
        message: "Cadastro realizado com sucesso.",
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