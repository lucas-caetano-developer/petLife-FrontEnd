import { authService } from '../../services/cliente/auth.service'

export class AuthController {
  static async login({ email, senha }: Record<string, any>) {
    try {
      const adminResponse = await authService.loginAdmin({ email, senha })

      return {
        success: true,
        tipo: 'ADMIN',
        data: adminResponse,
        redirectTo: '/admin/dashboard',
      }
    } catch (adminError) {
      console.log('Não é admin, tentando como cliente...')
    }

    try {
      const response = await authService.loginCliente({ email, senha })
      const clienteData = response.data || response

      console.log('Dados recebidos do login:', clienteData)

      return {
        success: true,
        tipo: 'CLIENTE',
        data: clienteData,
        redirectTo: '/cliente/loja',
      }
    } catch (clienteError) {
      return {
        success: false,
        message: 'E-mail ou senha inválidos.',
      }
    }
  }
}
