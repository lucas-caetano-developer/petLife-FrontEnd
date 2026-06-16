import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useNotificacaoStore = defineStore('notificacao', () => {
  const naoLidas = ref(0)

  function setNaoLidas(quantidade: number) {
    naoLidas.value = quantidade
  }

  function decrementarNaoLidas() {
    if (naoLidas.value > 0) {
      naoLidas.value--
    }
  }

  function zerarNaoLidas() {
    naoLidas.value = 0
  }

  function incrementarNaoLidas() {
    naoLidas.value++
  }

  return {
    naoLidas,
    setNaoLidas,
    decrementarNaoLidas,
    zerarNaoLidas,
    incrementarNaoLidas,
  }
})
