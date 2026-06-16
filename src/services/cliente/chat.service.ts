import { api } from '../api'

export const chatService = {
  listar() {
    return api.get('/chat')
  },

  limpar() {
    return api.delete('/chat')
  },

  async enviar(
    mensagem: string,
    callbacks: {
      onToken: (texto: string) => void
      onVisualData: (produtos: any[]) => void
      onFinish: () => void
      onError: (erro: string) => void
    },
  ) {
    try {
      const baseUrl = api.defaults.baseURL || ''

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      }

      const response = await fetch(`${baseUrl}/chat`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ mensagem }),
      })

      if (!response.ok || !response.body) {
        throw new Error('Falha na comunicação com o servidor')
      }
      const reader = response.body.getReader()
      const decoder = new TextDecoder('utf-8')
      let done = false
      let buffer = ''

      while (!done) {
        const { value, done: readerDone } = await reader.read()
        done = readerDone

        if (value) {
          buffer += decoder.decode(value, { stream: true })
          const linhas = buffer.split('\n')

          buffer = linhas.pop() || ''

          for (const linha of linhas) {
            if (linha.startsWith('data: ')) {
              const dataStr = linha.replace('data: ', '').trim()

              if (dataStr === '[DONE]') {
                callbacks.onFinish()
                return
              }

              try {
                const parsed = JSON.parse(dataStr)

                if (parsed.textToken) {
                  callbacks.onToken(parsed.textToken)
                }

                if (parsed.visualData) {
                  callbacks.onVisualData(parsed.visualData)
                }

                if (parsed.error) {
                  callbacks.onError(parsed.error)
                }
              } catch (e) {}
            }
          }
        }
      }
    } catch (error) {
      callbacks.onError('Erro ao conectar com o chat.')
    }
  },
}
