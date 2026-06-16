<template>
  <div class="admin-container">
    <header class="admin-header">
      <div class="header-info">
        <h1 class="fw-semibold size-24 primary-100">Registrar novo produto</h1>
        <p class="fw-regular size-14 neutral-80">
          Insira os dados do produto corretamente. O código único será gerado automaticamente.
        </p>
      </div>
    </header>

    <form @submit.prevent="salvarProduto" class="create-form-container">
      <section class="form-card">
        <h2 class="fw-semibold size-18 neutral-100 form-card__title">Dados do produto</h2>

        <div class="form-grid">
          <div class="field col-span-2">
            <div class="field__label-container">
              <label class="field__label">Nome do produto</label>
            </div>
            <input
              type="text"
              class="input"
              v-model="form.nome"
              placeholder="Insira o nome completo do produto"
            />
          </div>

          <div class="field">
            <div class="field__label-container">
              <label class="field__label">Categoria(s)</label>
            </div>
            <div
              class="dropdown-multi"
              :class="{ 'dropdown-multi--open': dropdownsAbertos.categorias }"
              @click.stop="dropdownsAbertos.categorias = !dropdownsAbertos.categorias"
            >
              <div class="dropdown-multi__selection">
                <div
                  v-for="cat in form.categoriasSelecionadas"
                  :key="cat.id"
                  class="tag size-12 neutral-80 fw-medium"
                >
                  {{ cat.nome || cat.descricao || cat.label }}
                  <span class="tag-fechar" @click.stop="removerCategoria(cat.id)">x</span>
                </div>

                <input
                  type="text"
                  class="dropdown-multi__input"
                  placeholder="Selecione..."
                  readonly
                  v-if="form.categoriasSelecionadas.length === 0"
                />
                <div class="dropdown-multi__icon-wrapper">
                  <img src="/src/assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
                </div>
              </div>
              <div class="dropdown-multi__list" v-show="dropdownsAbertos.categorias">
                <div
                  v-for="cat in dominios.categoriasProduto"
                  :key="cat.id"
                  class="dropdown-multi__option dropdown__option"
                  :class="{ 'is-selected': isCategoriaSelecionada(cat.id) }"
                  @click.stop="toggleCategoria(cat)"
                >
                  <div class="checkmark"></div>
                  <span>{{ cat.nome || cat.descricao || cat.label }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="field">
            <div class="field__label-container">
              <label class="field__label">Grupo de precificação</label>
            </div>
            <div class="dropdown" :class="{ 'dropdown--open': dropdownsAbertos.precificacao }">
              <div
                class="dropdown__header"
                @click.stop="dropdownsAbertos.precificacao = !dropdownsAbertos.precificacao"
              >
                <span
                  class="dropdown__selected"
                  :class="{ 'dropdown__selected--placeholder': !form.grupoPrecificacaoId }"
                >
                  {{ form.grupoPrecificacaoLabel }}
                </span>
                <div class="dropdown__icon">
                  <img src="/src/assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
                </div>
              </div>
              <div class="dropdown__list" v-show="dropdownsAbertos.precificacao">
                <div
                  v-for="grupo in dominios.gruposPrecificacao"
                  :key="grupo.id"
                  class="dropdown__option"
                  @click="selecionarPrecificacao(grupo)"
                >
                  {{ grupo.label || grupo.nome || grupo.descricao }}
                </div>
              </div>
            </div>
          </div>

          <div class="field">
            <div class="field__label-container">
              <label class="field__label">Tipo de Pet</label>
            </div>
            <div class="dropdown" :class="{ 'dropdown--open': dropdownsAbertos.tipoPet }">
              <div
                class="dropdown__header"
                @click.stop="dropdownsAbertos.tipoPet = !dropdownsAbertos.tipoPet"
              >
                <span
                  class="dropdown__selected"
                  :class="{ 'dropdown__selected--placeholder': !form.tipoPet }"
                >
                  {{ form.tipoPetLabel }}
                </span>
                <div class="dropdown__icon">
                  <img src="/src/assets/icons/arrow-down-secondary.svg" class="arrow-icon" />
                </div>
              </div>
              <div class="dropdown__list" v-show="dropdownsAbertos.tipoPet">
                <div
                  v-for="tipo in dominios.tiposPet"
                  :key="tipo.id || tipo.value"
                  class="dropdown__option"
                  @click="selecionarTipoPet(tipo)"
                >
                  {{ tipo.label || tipo.nome || tipo.descricao }}
                </div>
              </div>
            </div>
          </div>

          <div class="field">
            <div class="field__label-container">
              <label class="field__label">Código de barras</label>
            </div>
            <input
              type="text"
              class="input"
              v-model="form.codigoBarras"
              placeholder="Insira o código de barras"
            />
          </div>

          <div class="field">
            <div class="field__label-container">
              <label class="field__label">Material</label>
            </div>
            <input
              type="text"
              class="input"
              v-model="form.material"
              placeholder="Insira o material do produto"
            />
          </div>

          <div class="field">
            <div class="field__label-container">
              <label class="field__label">Cor</label>
            </div>
            <input
              type="text"
              class="input"
              v-model="form.cor"
              placeholder="Insira a cor do produto"
            />
          </div>

          <div class="field col-span-2">
            <div class="field__label-container">
              <label class="field__label">Produto Perecível? (Controla Validade)</label>
            </div>
            <label class="switch-container" style="margin-top: 8px">
              <input type="checkbox" class="switch-input" v-model="form.controlaValidade" />
              <span class="switch-track"></span>
            </label>
          </div>

          <div class="field col-span-2">
            <div class="field__label-container">
              <label class="field__label">Descrição</label>
            </div>
            <div class="input-container--scroll">
              <textarea
                class="input input--textarea"
                v-model="form.descricao"
                placeholder="Insira a descrição completa do produto"
              ></textarea>
            </div>
          </div>
        </div>

        <div
          style="margin: 32px 0 12px 0; border-top: 1px solid var(--neutral-20); padding-top: 24px"
        >
          <label class="field__label">
            Imagem do produto <span class="primary-80">(PNG)</span>
          </label>
        </div>

        <div class="upload-container">
          <input
            type="file"
            ref="inputImagem"
            accept="image/png"
            hidden
            @change="handleFileSelect"
          />

          <div
            class="upload-dropzone"
            :class="{ dragover: isDragging }"
            v-show="!arquivoImagem"
            @dragover.prevent="isDragging = true"
            @dragleave.prevent="isDragging = false"
            @drop.prevent="handleDrop"
            @click="acionarUpload"
          >
            <div class="upload-icon-wrapper">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15M17 8L12 3M12 3L7 8M12 3V15"
                  stroke="var(--primary-100)"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </div>
            <p class="fw-medium size-16 neutral-100">Clique ou arraste uma imagem PNG</p>
            <p class="fw-regular size-14 neutral-40">Tamanho máximo: 5MB</p>
            <button
              type="button"
              class="btn btn--sm btn--white-primary border-primary"
              style="margin-top: 8px; width: max-content; padding: 0 24px"
            >
              Selecionar imagem
            </button>
          </div>

          <div class="upload-preview" v-show="arquivoImagem">
            <div class="preview-image-container">
              <img :src="imagemPreviewUrl" alt="Preview" />
            </div>
            <div class="preview-info">
              <div style="display: flex; flex-direction: column">
                <span class="fw-medium size-14 neutral-100">{{ arquivoNome }}</span>
                <span class="fw-regular size-12 neutral-60">{{ arquivoTamanhoMB }} MB • PNG</span>
              </div>
              <button type="button" class="btn-remove-img danger" @click.stop="removerImagem">
                Remover
              </button>
            </div>
          </div>
        </div>
        <p class="field__error" v-show="erroUpload" style="display: block; margin-top: 8px">
          {{ erroUpload }}
        </p>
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
          @click="cancelarCriacao"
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
          {{ isSaving ? 'A registar...' : 'Registar produto' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

import { ProdutoAdminController } from '@/controllers/admin/produto.controller'
import { DominioController } from '@/controllers/shared/dominio.controller'

const router = useRouter()
const isSaving = ref(false)

const dominios = reactive({
  categoriasProduto: [] as any[],
  gruposPrecificacao: [] as any[],
  tiposPet: [] as any[],
})

const form = reactive({
  nome: '',
  codigoBarras: '',
  material: '',
  cor: '',
  descricao: '',
  grupoPrecificacaoId: '',
  grupoPrecificacaoLabel: 'Selecione',
  tipoPet: '',
  tipoPetLabel: 'Selecione',
  controlaValidade: false,
  categoriasSelecionadas: [] as any[],
})

const dropdownsAbertos = reactive({
  precificacao: false,
  tipoPet: false,
  categorias: false,
})

const fecharDropdownsGlobais = () => {
  dropdownsAbertos.precificacao = false
  dropdownsAbertos.tipoPet = false
  dropdownsAbertos.categorias = false
}

const inputImagem = ref<HTMLInputElement | null>(null)
const arquivoImagem = ref<File | null>(null)
const imagemPreviewUrl = ref('')
const arquivoNome = ref('')
const arquivoTamanhoMB = ref('0.00')
const erroUpload = ref('')
const isDragging = ref(false)

const MAX_SIZE_MB = 5
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024

const acionarUpload = () => {
  if (inputImagem.value) {
    inputImagem.value.click()
  }
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    const file = target.files[0]
    if (file) {
      processarArquivo(file)
    }
  }
}

const handleDrop = (event: DragEvent) => {
  isDragging.value = false
  if (event.dataTransfer?.files && event.dataTransfer.files.length > 0) {
    const file = event.dataTransfer.files[0]
    if (file) {
      processarArquivo(file)
    }
  }
}

const processarArquivo = (file: File) => {
  erroUpload.value = ''

  if (file.type !== 'image/png') {
    erroUpload.value = 'Por favor, selecione apenas ficheiros em formato PNG.'
    limparInputFile()
    return
  }

  if (file.size > MAX_SIZE_BYTES) {
    erroUpload.value = `O ficheiro excede o limite de ${MAX_SIZE_MB}MB.`
    limparInputFile()
    return
  }

  arquivoImagem.value = file
  imagemPreviewUrl.value = URL.createObjectURL(file)
  arquivoNome.value = file.name
  arquivoTamanhoMB.value = (file.size / (1024 * 1024)).toFixed(2)
}

const removerImagem = () => {
  arquivoImagem.value = null
  imagemPreviewUrl.value = ''
  arquivoNome.value = ''
  arquivoTamanhoMB.value = '0.00'
  limparInputFile()
}

const limparInputFile = () => {
  if (inputImagem.value) {
    inputImagem.value.value = ''
  }
}

onMounted(async () => {
  window.addEventListener('click', fecharDropdownsGlobais)
  await carregarDominios()
})

onUnmounted(() => {
  window.removeEventListener('click', fecharDropdownsGlobais)
  if (imagemPreviewUrl.value) URL.revokeObjectURL(imagemPreviewUrl.value)
})

const carregarDominios = async () => {
  const res = await DominioController.getAll()
  if (res.success && res.data) {
    dominios.categoriasProduto = res.data.categoriasProduto || []
    dominios.gruposPrecificacao = res.data.gruposPrecificacao || []
    dominios.tiposPet = res.data.tiposPet || []
  }
}

const selecionarPrecificacao = (grupo: any) => {
  form.grupoPrecificacaoId = grupo.id || grupo.value
  form.grupoPrecificacaoLabel = grupo.label || grupo.nome || grupo.descricao
  dropdownsAbertos.precificacao = false
}

const selecionarTipoPet = (tipo: any) => {
  form.tipoPet = tipo.id || tipo.value
  form.tipoPetLabel = tipo.label || tipo.nome || tipo.descricao
  dropdownsAbertos.tipoPet = false
}

const isCategoriaSelecionada = (id: number) => {
  return form.categoriasSelecionadas.some((c: any) => c.id === id)
}

const toggleCategoria = (cat: any) => {
  const index = form.categoriasSelecionadas.findIndex((c: any) => c.id === cat.id)
  if (index > -1) {
    form.categoriasSelecionadas.splice(index, 1)
  } else {
    form.categoriasSelecionadas.push(cat)
  }
}

const removerCategoria = (id: number) => {
  form.categoriasSelecionadas = form.categoriasSelecionadas.filter((c: any) => c.id !== id)
}

const cancelarCriacao = () => {
  router.push('/admin/produtos/listagem')
}

const salvarProduto = async () => {
  if (
    !form.nome.trim() ||
    !form.codigoBarras.trim() ||
    !form.material.trim() ||
    !form.cor.trim() ||
    !form.descricao.trim() ||
    !form.grupoPrecificacaoId ||
    !form.tipoPet ||
    form.categoriasSelecionadas.length === 0
  ) {
    alert('Todos os campos de dados do produto são obrigatórios.')
    return
  }

  if (!arquivoImagem.value) {
    alert('A imagem do produto é obrigatória.')
    return
  }

  isSaving.value = true

  const payload = {
    nome: form.nome.trim(),
    codigoBarras: form.codigoBarras.trim(),
    material: form.material.trim(),
    cor: form.cor.trim(),
    descricao: form.descricao.trim(),
    grupoPrecificacaoId: form.grupoPrecificacaoId,
    tipoPet: form.tipoPet,
    controlaValidade: form.controlaValidade,
    categoriaIds: form.categoriasSelecionadas.map((c: any) => c.id),
  }

  const resCreate = await ProdutoAdminController.create(payload, arquivoImagem.value)

  isSaving.value = false

  if (resCreate.success) {
    alert('Produto registado com sucesso!')
    router.push('/admin/produtos/listagem')
  } else {
    alert(resCreate.message || 'Erro ao registar o produto.')
  }
}
</script>

<style scoped>
.admin-container {
  display: flex;
  flex-direction: column;
  width: 100%;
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
   FORMULÁRIO (Portado do style.css original)
========================================== */
.create-form-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  margin-top: 8px; /* Ajuste fino */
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

.col-span-2 {
  grid-column: span 2;
}

.border-primary {
  border: 1px solid var(--primary-100) !important;
}

.input--textarea {
  min-height: 120px;
  resize: vertical;
  width: 100%;
  padding: 12px;
  font-family: inherit;
  border: 1px solid var(--neutral-40);
  border-radius: 8px;
  box-sizing: border-box;
}

/* ==========================================
   DROPDOWNS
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

/* ==========================================
   DROPDOWN MULTI (Categorias)
========================================== */
.dropdown-multi {
  position: relative;
  width: 100%;
}
.dropdown-multi__selection {
  min-height: 44px;
  padding: 8px 36px 8px 16px; /* Espaço para ícone */
  border: 1px solid var(--neutral-40);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: flex-start; /* Força que as tags vão da esquerda p/ direita */
  flex-wrap: wrap;
  gap: 8px;
  cursor: pointer;
  background-color: var(--white);
  position: relative;
}
.dropdown-multi__input {
  border: none;
  outline: none;
  background: transparent;
  font-size: 14px;
  color: var(--neutral-100);
  flex: 1;
  min-width: 100px;
  cursor: pointer;
}
.dropdown-multi__icon-wrapper {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s;
}
.dropdown-multi--open .dropdown-multi__icon-wrapper {
  transform: translateY(-50%) rotate(180deg);
}
.dropdown-multi__list {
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
.dropdown-multi__option {
  padding: 12px 16px;
  font-size: 14px;
  color: var(--neutral-100);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
}
.dropdown-multi__option:hover {
  background-color: var(--white-gray);
}

/* Custom Checkmark simples para Multi-Select */
.dropdown-multi__option .checkmark {
  width: 16px;
  height: 16px;
  border: 1px solid var(--neutral-40);
  border-radius: 4px;
  position: relative;
}
.dropdown-multi__option.is-selected .checkmark {
  background-color: var(--primary-100);
  border-color: var(--primary-100);
}
.dropdown-multi__option.is-selected .checkmark::after {
  content: '';
  position: absolute;
  left: 4px;
  top: 1px;
  width: 4px;
  height: 8px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

/* Tags do Multi Select */
.tag {
  display: inline-flex;
  align-items: center;
  background-color: var(--white-gray);
  border: 1px solid var(--neutral-20);
  padding: 4px 8px;
  border-radius: 4px;
  flex: 0 0 auto; /* Previne que a tag estique */
  white-space: nowrap; /* Garante que a tag fique numa linha só */
}
.tag-fechar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  margin-left: 6px;
  border-radius: 50%;
  background-color: var(--neutral-40);
  color: var(--white);
  font-size: 10px;
  cursor: pointer;
}
.tag-fechar:hover {
  background-color: var(--danger);
}

/* ==========================================
   ESTILO DO BOTÃO SWITCH
========================================== */
.switch-container {
  position: relative;
  display: inline-block;
  width: 44px;
  height: 24px;
  margin: 0;
}
.switch-input {
  opacity: 0;
  width: 0;
  height: 0;
}
.switch-track {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--neutral-40, #ccc);
  transition: 0.3s;
  border-radius: 24px;
}
.switch-track:before {
  position: absolute;
  content: '';
  height: 18px;
  width: 18px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 0.3s;
  border-radius: 50%;
}
.switch-input:checked + .switch-track {
  background-color: #38a169; /* Verde de Ativo */
}
.switch-input:checked + .switch-track:before {
  transform: translateX(20px);
}

/* ==========================================
   ÁREA DE UPLOAD
========================================== */
.upload-container {
  width: 100%;
}

.upload-dropzone {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 200px;
  background-color: var(--white);
  border: 2px dashed var(--secondary-40);
  border-radius: 12px;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
}

.upload-dropzone:hover,
.upload-dropzone.dragover {
  background-color: var(--hoover-campo);
  border-color: var(--primary-100);
}

.upload-icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  background-color: var(--secondary-20);
  border-radius: 50%;
  margin-bottom: 8px;
}

.upload-preview {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 400px;
  border: 1px solid var(--neutral-20);
  border-radius: 12px;
  overflow: hidden;
}

.preview-image-container {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 200px;
  background-color: var(--white-gray);
  border-bottom: 1px solid var(--neutral-20);
}

.preview-image-container img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.preview-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background-color: var(--white);
}

.btn-remove-img {
  display: flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: none;
  cursor: pointer;
  font-family: var(--font-family-base);
  font-size: 14px;
  font-weight: var(--font-medium);
  transition: opacity 0.2s;
  color: var(--danger);
}

.btn-remove-img:hover {
  opacity: 0.8;
}

.field__error {
  color: var(--danger);
  font-size: 14px;
  font-weight: 500;
}
</style>
