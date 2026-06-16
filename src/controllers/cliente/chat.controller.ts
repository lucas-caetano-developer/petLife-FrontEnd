import { chatService } from '../../services/cliente/chat.service'
import { ChatMensagemModel } from '../../models/cliente/chat.model'
import { getApiErrorMessage } from '../../utils/http-errors'

export class ChatController {
  /**
   @param mensagem 
   @param tokenJWT 
   @param callbacks 
   */
  static async enviar(
    mensagem: string,
    tokenJWT: string,
    callbacks: {
      onToken: (palavra: string) => void
      onVisualData: (produtos: any[]) => void
    },
  ) {
    try {
      const response = await fetch('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenJWT}`,
        },
        body: JSON.stringify({ mensagem }),
      })

      if (!response.body) throw new Error('Falha ao ler o fluxo de dados')

      const reader = response.body.getReader()
      const decoder = new TextDecoder('utf-8')

      let respostaCompleta = ''
      let produtosSugeridos: any[] = []
      let bufferStr = '' 

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        bufferStr += decoder.decode(value, { stream: true })
        const linhas = bufferStr.split('\n')

        bufferStr = linhas.pop() || ''

        for (const linha of linhas) {
          if (linha.trim() === '') continue

          if (linha === 'data: [DONE]') {
            return {
              success: true,
              data: ChatMensagemModel.fromApi({
                autor: 'IA',
                mensagemTexto: respostaCompleta,
                produtosSugeridos: produtosSugeridos, 
                createdAt: new Date().toISOString(),
              }),
            }
          }

          if (linha.startsWith('data: ')) {
            const dataStr = linha.replace('data: ', '')
            try {
              const dataObj = JSON.parse(dataStr)

              if (dataObj.textToken) {
                respostaCompleta += dataObj.textToken
                callbacks.onToken(dataObj.textToken)
              }
              else if (dataObj.visualData) {
                produtosSugeridos = dataObj.visualData
                callbacks.onVisualData(dataObj.visualData) 
              }
              else if (dataObj.error) {
                throw new Error(dataObj.error)
              }
            } catch (e) {
            }
          }
        }
      }

      return {
        success: true,
        data: ChatMensagemModel.fromApi({
          autor: 'IA',
          mensagemTexto: respostaCompleta,
          produtosSugeridos: produtosSugeridos,
          createdAt: new Date().toISOString(),
        }),
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error) }
    }
  }

  static async listar() {
    try {
      const response = await chatService.listar()

      let payload = response
      if (
        response &&
        response.data &&
        !Array.isArray(response.data) &&
        response.data.opcoesIniciais
      ) {
        payload = response.data
      }

      const mensagens = Array.isArray(payload.data) ? payload.data : []
      const opcoesIniciais = Array.isArray(payload.opcoesIniciais) ? payload.opcoesIniciais : []

      return {
        success: true,
        data: mensagens.map((item: any) => ChatMensagemModel.fromApi(item)),
        opcoesIniciais: opcoesIniciais,
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error), opcoesIniciais: [] }
    }
  }

  static async limpar() {
    try {
      const response = await chatService.limpar()
      const payload = response.data || response

      return {
        success: true,
        message: payload.message || 'Chat limpo com sucesso.',
      }
    } catch (error) {
      return { success: false, message: getApiErrorMessage(error) }
    }
  }
}
