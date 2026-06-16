import { categoriaService } from "../../services/cliente/categoria.service";
import { CategoriaModel } from "../../models/cliente/categoria.model";
import { getApiErrorMessage } from "../../utils/http-errors";

export class CategoriaController {
  static async list() {
    try {
      const response = await categoriaService.list();
      return {
        success: true,
        data: response.map((item: any) => CategoriaModel.fromApi(item)),
      };
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), error };
    }
  }
}