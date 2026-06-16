<template>
  <div class="admin-container">
    <button type="button" class="btn-voltar" @click="tentarCancelar">
      <img
        src="/src/assets/icons/arrow-left-secondary.svg"
        alt="Voltar"
        style="width: 16px; height: 16px"
      />
      Voltar
    </button>

    <header class="admin-header">
      <div class="header-info">
        <h1 class="fw-semibold size-24 primary-100">Registrar entrada no estoque</h1>
        <p class="fw-regular size-14 neutral-80">Insira os dados do lote corretamente.</p>
      </div>
    </header>

    <form @submit.prevent="salvarEntrada" class="create-form-container">
      <section class="form-card">
        <h2 class="fw-semibold size-18 neutral-100 form-card__title">Dados do lote</h2>

        <div class="form-grid">
          <div class="field">
            <div class="field__label-container">
              <label class="field__label">Código do produto <span class="danger">*</span></label>
            </div>
            <div class="dropdown" :class="{ 'dropdown--open': dropdownsAbertos.produto }">
              <div class="dropdown__header" @click.stop="abrirDropdown('produto')">
                <span
                  class="dropdown__selected"
                  :class="{ 'dropdown__selected--placeholder': !form.produtoId }"
                >
                  {{ form.produtoLabel }}
                </span>
                <div class="dropdown__icon">
                  <img src="/src/assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
                </div>
              </div>
              <div class="dropdown__list" v-show="dropdownsAbertos.produto">
                <div
                  v-for="prod in listas.produtos"
                  :key="prod.id"
                  class="dropdown__option"
                  @click.stop="selecionarProduto(prod)"
                >
                  {{ prod.codigo }} - {{ prod.nome }}
                </div>
                <div v-if="listas.produtos.length === 0" class="dropdown__option neutral-60">
                  Nenhum produto cadastrado.
                </div>
              </div>
            </div>
          </div>

          <div class="field">
            <div class="field__label-container">
              <label class="field__label">Fornecedor <span class="danger">*</span></label>
            </div>
            <div class="dropdown" :class="{ 'dropdown--open': dropdownsAbertos.fornecedor }">
              <div class="dropdown__header" @click.stop="abrirDropdown('fornecedor')">
                <span
                  class="dropdown__selected"
                  :class="{ 'dropdown__selected--placeholder': !form.fornecedorId }"
                >
                  {{ form.fornecedorLabel }}
                </span>
                <div class="dropdown__icon">
                  <img src="/src/assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
                </div>
              </div>
              <div class="dropdown__list" v-show="dropdownsAbertos.fornecedor">
                <div
                  v-for="forn in listas.fornecedores"
                  :key="forn.id"
                  class="dropdown__option"
                  @click.stop="selecionarFornecedor(forn)"
                >
                  {{ forn.razaoSocial || forn.nomeFantasia }}
                </div>
                <div v-if="listas.fornecedores.length === 0" class="dropdown__option neutral-60">
                  Nenhum fornecedor cadastrado.
                </div>
              </div>
            </div>
          </div>

          <div class="field">
            <div class="field__label-container">
              <label class="field__label">Variação <span class="danger">*</span></label>
            </div>
            <div style="display: flex; gap: 8px">
              <div
                class="dropdown"
                :class="{ 'dropdown--open': dropdownsAbertos.tipoCaracteristica }"
                style="width: 140px; flex-shrink: 0"
              >
                <div class="dropdown__header" @click.stop="abrirDropdown('tipoCaracteristica')">
                  <span class="dropdown__selected">{{ form.tipoCaracteristicaLabel }}</span>
                  <div class="dropdown__icon">
                    <img src="/src/assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
                  </div>
                </div>
                <div class="dropdown__list" v-show="dropdownsAbertos.tipoCaracteristica">
                  <div
                    class="dropdown__option"
                    @click.stop="selecionarTipoCaracteristica('tamanho', 'Tamanho')"
                  >
                    Tamanho
                  </div>
                  <div
                    class="dropdown__option"
                    @click.stop="selecionarTipoCaracteristica('volume', 'Volume')"
                  >
                    Volume
                  </div>
                </div>
              </div>

              <div
                class="dropdown"
                :class="{ 'dropdown--open': dropdownsAbertos.valorCaracteristica }"
                style="flex: 1"
              >
                <div class="dropdown__header" @click.stop="abrirDropdown('valorCaracteristica')">
                  <span
                    class="dropdown__selected"
                    :class="{ 'dropdown__selected--placeholder': !form.valorCaracteristica }"
                  >
                    {{ form.valorCaracteristicaLabel }}
                  </span>
                  <div class="dropdown__icon">
                    <img src="/src/assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
                  </div>
                </div>
                <div class="dropdown__list" v-show="dropdownsAbertos.valorCaracteristica">
                  <div
                    v-for="item in opcoesCaracteristica"
                    :key="item.value"
                    class="dropdown__option"
                    @click.stop="selecionarValorCaracteristica(item)"
                  >
                    {{ item.label }}
                  </div>
                  <div v-if="opcoesCaracteristica.length === 0" class="dropdown__option neutral-60">
                    Nenhuma opção disponível.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="field">
            <div class="field__label-container">
              <label class="field__label">Quantidade recebida <span class="danger">*</span></label>
            </div>
            <input
              type="number"
              class="input"
              v-model="form.quantidade"
              placeholder="Insira a quantidade"
              min="1"
            />
          </div>

          <div class="field">
            <div class="field__label-container">
              <label class="field__label"
                >Valor de custo (por unidade) <span class="danger">*</span></label
              >
            </div>
            <input
              type="text"
              class="input"
              v-model="form.valorCusto"
              @input="mascaraMoeda"
              placeholder="R$ 0,00"
            />
          </div>

          <div class="field" v-if="produtoSelecionado && produtoSelecionado.controlaValidade">
            <div class="field__label-container">
              <label class="field__label">Data de vencimento <span class="danger">*</span></label>
            </div>
            <input type="date" class="input" v-model="form.dataValidade" />
          </div>
        </div>
      </section>

      <div
        class="form-actions"
        style="
          display: flex;
          justify-content: flex-end;
          gap: 16px;
          margin-top: 24px;
          margin-bottom: 40px;
        "
      >
        <button
          type="button"
          class="btn btn--lg btn--white-primary border-primary"
          @click="tentarCancelar"
          style="width: 140px"
          :disabled="isSaving"
        >
          Cancelar
        </button>

        <button
          type="submit"
          class="btn btn--lg btn--primary"
          style="width: max-content; padding: 0 24px; gap: 8px"
          :disabled="isSaving"
        >
          <img
            src="/src/assets/icons/save-white.svg"
            class="icon icon--sm"
            alt="Salvar"
            v-if="!isSaving"
          />
          {{ isSaving ? 'A registar...' : 'Registrar entrada' }}
        </button>
      </div>
    </form>
  </div>

  <div
    class="modal-overlay"
    :class="{ 'modal-overlay--open': showModalCancelWarning }"
    @click.self="showModalCancelWarning = false"
  >
    <div class="modal-box">
      <div class="modal__icon modal__icon--warning">
        <img
          src="/src/assets/icons/modal-alert.svg"
          alt="Atenção"
          onerror="this.style.display = 'none'"
        />
      </div>

      <h2 class="modal__title">Atenção!</h2>
      <p class="modal__description" style="max-width: 90%">
        Caso volte, as informações que você preencheu não serão salvas. Tem certeza que deseja
        voltar?
      </p>

      <footer class="modal__footer w-100" style="margin-top: 16px">
        <button
          type="button"
          class="btn btn--lg"
          style="
            background-color: transparent;
            border: 1px solid var(--warning);
            color: var(--warning);
          "
          @click="showModalCancelWarning = false"
        >
          Cancelar
        </button>
        <button
          type="button"
          class="btn btn--lg"
          style="background-color: var(--warning); color: white; border: none"
          @click="confirmarCancelamento"
        >
          Confirmar
        </button>
      </footer>
    </div>
  </div>

  <div class="modal-overlay" :class="{ 'modal-overlay--open': showModalSaveSuccess }">
    <div class="modal-box">
      <div class="modal__icon modal__icon--success">
        <img
          src="/src/assets/icons/modal-success.svg"
          alt="Sucesso"
          onerror="this.style.display = 'none'"
        />
      </div>

      <h2 class="modal__title">Produto adicionado!</h2>
      <p class="modal__description">O produto foi registrado no seu estoque com sucesso.</p>

      <footer class="modal__footer w-100" style="margin-top: 16px">
        <button type="button" class="btn btn--lg btn--success" @click="fecharModalSucesso">
          Fechar
        </button>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

import { ProdutoAdminController } from '@/controllers/admin/produto.controller'
import { FornecedorController } from '@/controllers/admin/fornecedor.controller'
import { EstoqueController } from '@/controllers/admin/estoque.controller'
import { DominioController } from '@/controllers/shared/dominio.controller'

const router = useRouter()

const isSaving = ref(false)
const showModalCancelWarning = ref(false)
const showModalSaveSuccess = ref(false)

const dropdownsAbertos = reactive({
  produto: false,
  fornecedor: false,
  tipoCaracteristica: false,
  valorCaracteristica: false,
})

const listas = reactive({
  produtos: [] as any[],
  fornecedores: [] as any[],
})

const dominios = reactive({
  tamanhos: [] as any[],
  volumes: [] as any[],
})

const form = reactive({
  produtoId: '',
  produtoLabel: 'Selecione',
  fornecedorId: '',
  fornecedorLabel: 'Selecione',
  tipoCaracteristica: 'tamanho',
  tipoCaracteristicaLabel: 'Tamanho',
  valorCaracteristica: '',
  valorCaracteristicaLabel: 'Selecione...',
  quantidade: '',
  valorCusto: '',
  dataValidade: '',
})

const produtoSelecionado = computed(() => {
  if (!form.produtoId) return null
  return listas.produtos.find((p) => p.id === form.produtoId) || null
})

const opcoesCaracteristica = computed(() => {
  return form.tipoCaracteristica === 'tamanho' ? dominios.tamanhos : dominios.volumes
})

onMounted(async () => {
  window.addEventListener('click', fecharDropdownsGlobais)

  const [resProdutos, resFornecedores, resDominios] = await Promise.all([
    ProdutoAdminController.search({ size: 1000 }),
    FornecedorController.list(),
    DominioController.getAll(),
  ])

  if (resProdutos.success && resProdutos.data) {
    listas.produtos = resProdutos.data
  }

  if (resFornecedores.success && resFornecedores.data) {
    listas.fornecedores = resFornecedores.data
  }

  if (resDominios.success && resDominios.data) {
    dominios.tamanhos = resDominios.data.tamanhos || []
    dominios.volumes = resDominios.data.volumes || []
  }
})

onUnmounted(() => {
  window.removeEventListener('click', fecharDropdownsGlobais)
})

const fecharDropdownsGlobais = () => {
  dropdownsAbertos.produto = false
  dropdownsAbertos.fornecedor = false
  dropdownsAbertos.tipoCaracteristica = false
  dropdownsAbertos.valorCaracteristica = false
}

const abrirDropdown = (
  tipo: 'produto' | 'fornecedor' | 'tipoCaracteristica' | 'valorCaracteristica',
) => {
  const isAlreadyOpen = dropdownsAbertos[tipo]
  fecharDropdownsGlobais()
  if (!isAlreadyOpen) {
    dropdownsAbertos[tipo] = true
  }
}

const selecionarProduto = (prod: any) => {
  form.produtoId = prod.id
  form.produtoLabel = `${prod.codigo} - ${prod.nome}`
  dropdownsAbertos.produto = false
  form.dataValidade = ''
}

const selecionarFornecedor = (forn: any) => {
  form.fornecedorId = forn.id
  form.fornecedorLabel = forn.razaoSocial || forn.nomeFantasia
  dropdownsAbertos.fornecedor = false
}

const selecionarTipoCaracteristica = (valor: string, label: string) => {
  form.tipoCaracteristica = valor
  form.tipoCaracteristicaLabel = label
  form.valorCaracteristica = ''
  form.valorCaracteristicaLabel = 'Selecione...'
  dropdownsAbertos.tipoCaracteristica = false
}

const selecionarValorCaracteristica = (item: any) => {
  form.valorCaracteristica = item.value
  form.valorCaracteristicaLabel = item.label
  dropdownsAbertos.valorCaracteristica = false
}

const mascaraMoeda = (event: Event) => {
  const target = event.target as HTMLInputElement
  let valor = target.value.replace(/\D/g, '')

  if (valor === '') {
    form.valorCusto = ''
    return
  }

  const valorDecimal = (Number(valor) / 100).toFixed(2)
  form.valorCusto = 'R$ ' + valorDecimal.replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

const getValorCustoNumerico = () => {
  if (!form.valorCusto) return 0
  const limpo = form.valorCusto.replace('R$ ', '').replace(/\./g, '').replace(',', '.')
  return parseFloat(limpo) || 0
}

const tentarCancelar = () => {
  showModalCancelWarning.value = true
}

const confirmarCancelamento = () => {
  showModalCancelWarning.value = false
  router.push('/admin/estoque/listagem')
}

const fecharModalSucesso = () => {
  showModalSaveSuccess.value = false
  router.push('/admin/estoque/listagem')
}

const salvarEntrada = async () => {
  if (
    !form.produtoId ||
    !form.fornecedorId ||
    !form.quantidade ||
    !form.valorCusto ||
    !form.valorCaracteristica
  ) {
    alert('Preencha todos os campos obrigatórios (*).')
    return
  }

  if (produtoSelecionado.value?.controlaValidade && !form.dataValidade) {
    alert('A data de vencimento é obrigatória para este produto específico.')
    return
  }

  isSaving.value = true

  const dataValidadeFormatada = form.dataValidade ? `${form.dataValidade}T00:00:00.000Z` : undefined
  const payload = {
    fornecedorId: Number(form.fornecedorId),
    itens: [
      {
        produtoId: Number(form.produtoId),
        tamanho: form.tipoCaracteristica === 'tamanho' ? form.valorCaracteristica : undefined,
        volume: form.tipoCaracteristica === 'volume' ? form.valorCaracteristica : undefined,
        quantidade: Number(form.quantidade),
        valorCusto: getValorCustoNumerico(),
        dataValidade: dataValidadeFormatada,
      },
    ],
  }

  const response = await EstoqueController.registrarEntrada(payload)

  isSaving.value = false

  if (response.success) {
    showModalSaveSuccess.value = true
  } else {
    alert(response.message || 'Erro ao registrar entrada no estoque.')
  }
}
</script>

<style scoped>
.admin-container {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.btn-voltar {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: transparent;
  border: none;
  color: var(--primary-100);
  font-weight: var(--font-medium);
  font-size: 14px;
  cursor: pointer;
  padding: 0;
  margin-bottom: 16px;
  width: max-content;
  transition: opacity 0.2s;
}
.btn-voltar:hover {
  opacity: 0.7;
}

.admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32px;
}

.header-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.header-info h1,
.header-info p {
  margin: 0;
  line-height: 1.2;
}

/* ==========================================
   FORMULÁRIO E LAYOUT GERAL
========================================== */
.create-form-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  margin-top: 40px;
}

.form-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  background-color: var(--white);
  border: 1px solid var(--neutral-20);
  border-radius: 12px;
  padding: 32px;
  box-sizing: border-box;
}

.form-card__title {
  margin: 0 0 24px 0;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px 16px;
}

.border-primary {
  border: 1px solid var(--primary-100) !important;
}

/* ==========================================
   DROPDOWNS ESTILIZADOS
========================================== */
.dropdown {
  position: relative;
  width: 100%;
}
.dropdown__header {
  height: 44px;
  padding: 0 16px;
  border: 1px solid var(--neutral-40);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  background-color: var(--white);
}

.dropdown__selected {
  font-size: 14px;
  color: var(--neutral-100);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dropdown__selected--placeholder {
  color: var(--neutral-60);
}

.dropdown__icon {
  transition: transform 0.2s;
}
.dropdown--open .dropdown__icon {
  transform: rotate(180deg);
}

.dropdown__list {
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  background-color: var(--white);
  border: 1px solid var(--neutral-40);
  border-radius: 8px;
  margin-top: 4px;
  z-index: 100;
  max-height: 200px;
  overflow-y: auto;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}
.dropdown__option {
  padding: 12px 16px;
  font-size: 14px;
  color: var(--neutral-100);
  cursor: pointer;
}
.dropdown__option:hover {
  background-color: var(--white-gray);
}

.w-100 {
  width: 100%;
}
</style>
