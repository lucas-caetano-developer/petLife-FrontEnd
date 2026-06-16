import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useCartStore = defineStore('cart', () => {
  const totalItens = ref(0)

  function setTotalItens(quantidade: number) {
    totalItens.value = quantidade
  }

  return { totalItens, setTotalItens }
})
