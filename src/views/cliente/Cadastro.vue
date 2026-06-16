<template>
  <main class="register-main" @click="closeAllDropdowns">
    <section class="register-section-content section--scroll">
      <div class="register-container">
        <a
          href="#"
          @click.prevent="router.back()"
          class="back-container"
          style="text-decoration: none; color: inherit; cursor: pointer"
        >
          <img :src="iconArrowLeft" alt="Voltar" />
          <span class="fw-regular size-16">Voltar</span>
        </a>

        <header class="register-header">
          <h1 class="fw-bold size-24 primary-100">Cadastro de cliente</h1>
          <p class="fw-regular size-14 neutral-60">
            Preencha os dados abaixo para cadastrar uma nova conta.
          </p>
        </header>

        <form @submit.prevent="handleRegister" class="register-form">
          <div class="field">
            <label class="field__label">Nome completo</label>
            <input
              type="text"
              class="input"
              placeholder="Insira seu nome completo"
              v-model="form.nome"
              required
            />
          </div>

          <div class="form-row">
            <div class="field">
              <label class="field__label">E-mail</label>
              <input
                type="email"
                class="input"
                placeholder="seu@email.com"
                v-model="form.email"
                required
              />
            </div>
            <div class="field">
              <label class="field__label">CPF</label>
              <input
                type="text"
                class="input"
                placeholder="000.000.000-00"
                v-model="form.cpf"
                @input="form.cpf = normalizeCPF($event.target.value)"
                required
              />
            </div>
          </div>

          <div class="form-row">
            <div class="field">
              <label class="field__label">Data de nascimento</label>
              <input
                type="text"
                class="input"
                placeholder="DD/MM/AAAA"
                v-model="form.dataNascimento"
                @input="form.dataNascimento = normalizeDate($event.target.value)"
                required
              />
            </div>

            <div class="field">
              <label class="field__label">Gênero</label>
              <div class="dropdown" :class="{ 'dropdown--open': dropdowns.genero }">
                <div class="dropdown__header" @click.stop="toggleDropdown('genero')">
                  <span
                    class="dropdown__selected"
                    :class="{ 'dropdown__selected--placeholder': !form.genero }"
                  >
                    {{ getLabel(dominios.generos, form.genero) || 'Selecione' }}
                  </span>
                  <div class="dropdown__icon">
                    <img :src="iconArrowDown" class="arrow-icon" />
                  </div>
                </div>
                <div class="dropdown__list" v-show="dropdowns.genero">
                  <div
                    v-for="item in dominios.generos"
                    :key="item.value"
                    class="dropdown__option"
                    @click="selectOption('genero', form, 'genero', item.value)"
                  >
                    {{ item.label }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="form-row phone-row">
            <div class="field flex-3">
              <label class="field__label">Tipo de telefone</label>
              <div class="dropdown" :class="{ 'dropdown--open': dropdowns.tipoTelefone }">
                <div class="dropdown__header" @click.stop="toggleDropdown('tipoTelefone')">
                  <span
                    class="dropdown__selected"
                    :class="{ 'dropdown__selected--placeholder': !form.tipoTelefone }"
                  >
                    {{ getLabel(dominios.tiposTelefone, form.tipoTelefone) || 'Selecione' }}
                  </span>
                  <div class="dropdown__icon">
                    <img :src="iconArrowDown" class="arrow-icon" />
                  </div>
                </div>
                <div class="dropdown__list" v-show="dropdowns.tipoTelefone">
                  <div
                    v-for="item in dominios.tiposTelefone"
                    :key="item.value"
                    class="dropdown__option"
                    @click="selectOption('tipoTelefone', form, 'tipoTelefone', item.value)"
                  >
                    {{ item.label }}
                  </div>
                </div>
              </div>
            </div>

            <div class="field flex-1">
              <label class="field__label">DDD</label>
              <input
                type="text"
                class="input"
                placeholder="00"
                v-model="form.ddd"
                @input="form.ddd = onlyNumbers($event.target.value).slice(0, 2)"
              />
            </div>
            <div class="field flex-3">
              <label class="field__label">Número de telefone</label>
              <input
                type="text"
                class="input"
                placeholder="Insira o número"
                v-model="form.numeroTelefone"
                @input="form.numeroTelefone = normalizePhone($event.target.value)"
              />
            </div>
          </div>

          <div class="form-row">
            <div class="field">
              <label class="field__label">Senha</label>
              <div class="input-group">
                <input
                  :type="isPasswordVisible ? 'text' : 'password'"
                  class="input input--password"
                  placeholder="Insira a senha"
                  v-model="form.senha"
                  required
                />
                <button
                  type="button"
                  class="btn-eye"
                  @click="isPasswordVisible = !isPasswordVisible"
                >
                  <img :src="isPasswordVisible ? iconEyeOn : iconEyeOff" class="eye-icon" />
                </button>
              </div>
            </div>
            <div class="field">
              <label class="field__label">Confirmar senha</label>
              <div class="input-group">
                <input
                  :type="isConfirmPasswordVisible ? 'text' : 'password'"
                  class="input input--password"
                  placeholder="Insira a senha novamente"
                  v-model="form.confirmarSenha"
                  required
                />
                <button
                  type="button"
                  class="btn-eye"
                  @click="isConfirmPasswordVisible = !isConfirmPasswordVisible"
                >
                  <img :src="isConfirmPasswordVisible ? iconEyeOn : iconEyeOff" class="eye-icon" />
                </button>
              </div>
            </div>
          </div>

          <ul class="password-requirements primary-100 fw-medium size-12">
            <li>• 8 caracteres</li>
            <li>• 1 maiúscula</li>
            <li>• 1 minúscula</li>
            <li>• 1 caracter especial</li>
          </ul>

          <hr style="border: 0; border-top: 1px solid var(--neutral-20); margin: 16px 0" />

          <div class="card-selection">
            <h3 class="fw-bold size-16 primary-100">Endereço</h3>

            <div class="address-list">
              <p v-if="addresses.length === 0" class="size-14 neutral-80 empty-msg">
                Nenhum endereço adicionado.
              </p>

              <div v-for="addr in addresses" :key="addr.id" class="address-item">
                <div style="display: flex; justify-content: space-between; align-items: center">
                  <span class="fw-bold size-14">{{ addr.nomeIdentificacao }}</span>
                  <div class="address-item__actions">
                    <img :src="iconEdit" @click="editAddress(addr)" alt="Editar" />
                    <img :src="iconTrash" @click="removeAddress(addr.id)" alt="Excluir" />
                  </div>
                </div>
                <p class="size-12 neutral-60">
                  {{ getLabel(dominios.tiposLogradouro, addr.tipoLogradouro) }}
                  {{ addr.logradouro }}, {{ addr.numero }} -
                  {{ addr.bairro }}
                </p>
                <p class="size-12 neutral-60">
                  {{ addr.nomeCidade }}, {{ addr.nomeEstado }} - {{ addr.cep }}
                </p>
              </div>
            </div>

            <button
              v-if="!isAddressFormOpen"
              type="button"
              @click="openAddressForm"
              class="btn btn--sm btn--secondary btn--fit"
            >
              <img :src="iconAddWhite" alt="" />
              Adicionar endereço
            </button>

            <div v-if="isAddressFormOpen" class="address-form-container">
              <div class="register-form">
                <div class="field">
                  <label class="field__label">Apelido (Identificação)</label>
                  <input
                    type="text"
                    class="input"
                    placeholder="Ex: Casa, Trabalho"
                    v-model="addressForm.nomeIdentificacao"
                  />
                </div>

                <div class="field">
                  <label class="field__label">Tipo de residência</label>
                  <div class="dropdown" :class="{ 'dropdown--open': dropdowns.tipoResidencia }">
                    <div class="dropdown__header" @click.stop="toggleDropdown('tipoResidencia')">
                      <span
                        class="dropdown__selected"
                        :class="{ 'dropdown__selected--placeholder': !addressForm.tipoResidencia }"
                      >
                        {{
                          getLabel(dominios.tiposResidencia, addressForm.tipoResidencia) ||
                          'Selecione'
                        }}
                      </span>
                      <div class="dropdown__icon">
                        <img :src="iconArrowDown" class="arrow-icon" />
                      </div>
                    </div>
                    <div class="dropdown__list" v-show="dropdowns.tipoResidencia">
                      <div
                        v-for="item in dominios.tiposResidencia"
                        :key="item.value"
                        class="dropdown__option"
                        @click="
                          selectOption('tipoResidencia', addressForm, 'tipoResidencia', item.value)
                        "
                      >
                        {{ item.label }}
                      </div>
                    </div>
                  </div>
                </div>

                <div class="form-row">
                  <div class="field">
                    <label class="field__label">Tipo de endereço</label>
                    <div class="dropdown" :class="{ 'dropdown--open': dropdowns.tipoEndereco }">
                      <div class="dropdown__header" @click.stop="toggleDropdown('tipoEndereco')">
                        <span
                          class="dropdown__selected"
                          :class="{ 'dropdown__selected--placeholder': !addressForm.tipoEndereco }"
                        >
                          {{
                            getLabel(dominios.tiposEndereco, addressForm.tipoEndereco) ||
                            'Selecione'
                          }}
                        </span>
                        <div class="dropdown__icon">
                          <img :src="iconArrowDown" class="arrow-icon" />
                        </div>
                      </div>
                      <div class="dropdown__list" v-show="dropdowns.tipoEndereco">
                        <div
                          v-for="item in dominios.tiposEndereco"
                          :key="item.value"
                          class="dropdown__option"
                          @click="
                            selectOption('tipoEndereco', addressForm, 'tipoEndereco', item.value)
                          "
                        >
                          {{ item.label }}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="field">
                    <label class="field__label">Tipo de logradouro</label>
                    <div class="dropdown" :class="{ 'dropdown--open': dropdowns.tipoLogradouro }">
                      <div class="dropdown__header" @click.stop="toggleDropdown('tipoLogradouro')">
                        <span
                          class="dropdown__selected"
                          :class="{
                            'dropdown__selected--placeholder': !addressForm.tipoLogradouro,
                          }"
                        >
                          {{
                            getLabel(dominios.tiposLogradouro, addressForm.tipoLogradouro) ||
                            'Selecione'
                          }}
                        </span>
                        <div class="dropdown__icon">
                          <img :src="iconArrowDown" class="arrow-icon" />
                        </div>
                      </div>
                      <div class="dropdown__list" v-show="dropdowns.tipoLogradouro">
                        <div
                          v-for="item in dominios.tiposLogradouro"
                          :key="item.value"
                          class="dropdown__option"
                          @click="
                            selectOption(
                              'tipoLogradouro',
                              addressForm,
                              'tipoLogradouro',
                              item.value,
                            )
                          "
                        >
                          {{ item.label }}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="form-row">
                  <div class="field">
                    <label class="field__label">Logradouro</label>
                    <input
                      type="text"
                      class="input"
                      placeholder="Ex: Rua das Flores"
                      v-model="addressForm.logradouro"
                    />
                  </div>
                  <div class="field" style="flex: 0 0 100px">
                    <label class="field__label">Número</label>
                    <input
                      type="text"
                      class="input"
                      placeholder="Ex: 25"
                      v-model="addressForm.numero"
                    />
                  </div>
                </div>

                <div class="form-row">
                  <div class="field">
                    <label class="field__label">Bairro</label>
                    <input type="text" class="input" v-model="addressForm.bairro" />
                  </div>
                  <div class="field">
                    <label class="field__label">Cidade</label>
                    <input type="text" class="input" v-model="addressForm.nomeCidade" />
                  </div>
                </div>

                <div class="form-row">
                  <div class="field">
                    <label class="field__label">Estado</label>
                    <div class="dropdown" :class="{ 'dropdown--open': dropdowns.nomeEstado }">
                      <div class="dropdown__header" @click.stop="toggleDropdown('nomeEstado')">
                        <span
                          class="dropdown__selected"
                          :class="{ 'dropdown__selected--placeholder': !addressForm.nomeEstado }"
                        >
                          {{ addressForm.nomeEstado || 'Selecione' }}
                        </span>
                        <div class="dropdown__icon">
                          <img :src="iconArrowDown" class="arrow-icon" />
                        </div>
                      </div>
                      <div class="dropdown__list" v-show="dropdowns.nomeEstado">
                        <div
                          v-for="item in dominios.estados"
                          :key="item.id"
                          class="dropdown__option"
                          @click="selectOption('nomeEstado', addressForm, 'nomeEstado', item.label)"
                        >
                          {{ item.label }}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div class="field">
                    <label class="field__label">País</label>
                    <div class="dropdown" :class="{ 'dropdown--open': dropdowns.nomePais }">
                      <div class="dropdown__header" @click.stop="toggleDropdown('nomePais')">
                        <span
                          class="dropdown__selected"
                          :class="{ 'dropdown__selected--placeholder': !addressForm.nomePais }"
                        >
                          {{ addressForm.nomePais || 'Selecione' }}
                        </span>
                        <div class="dropdown__icon">
                          <img :src="iconArrowDown" class="arrow-icon" />
                        </div>
                      </div>
                      <div class="dropdown__list" v-show="dropdowns.nomePais">
                        <div
                          v-for="item in dominios.paises"
                          :key="item.id"
                          class="dropdown__option"
                          @click="selectOption('nomePais', addressForm, 'nomePais', item.label)"
                        >
                          {{ item.label }}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="field">
                  <label class="field__label">CEP</label>
                  <input
                    type="text"
                    class="input"
                    placeholder="00000-000"
                    v-model="addressForm.cep"
                    @input="addressForm.cep = normalizeCEP($event.target.value)"
                  />
                </div>

                <div class="field--textarea">
                  <label class="field__label">Observação (Opcional)</label>
                  <div class="input-container--scroll">
                    <textarea
                      class="input--textarea"
                      placeholder="Insira a observação"
                      v-model="addressForm.observacoes"
                    ></textarea>
                  </div>
                </div>

                <div class="form-row" style="gap: 12px; margin-top: 16px">
                  <button
                    type="button"
                    @click="closeAddressForm"
                    class="btn btn--sm btn--white-secondary"
                  >
                    Cancelar
                  </button>
                  <button type="button" @click="saveAddress" class="btn btn--sm btn--primary">
                    Salvar
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="card-selection" style="margin-top: 24px">
            <h3 class="fw-bold size-16 primary-100">Cartão de crédito</h3>

            <div class="card-list">
              <p v-if="cards.length === 0" class="size-14 neutral-80 empty-msg">
                Nenhum cartão adicionado.
              </p>

              <div v-for="card in cards" :key="card.id" class="card-item">
                <div style="display: flex; justify-content: space-between; align-items: center">
                  <span class="fw-bold size-14">
                    **** **** **** {{ card.numeroCartao.slice(-4) }}
                    <span v-if="card.preferencial" class="primary-100">(Preferencial)</span>
                  </span>
                  <div class="address-item__actions">
                    <img :src="iconEdit" @click="editCard(card)" alt="Editar" />
                    <img :src="iconTrash" @click="removeCard(card.id)" alt="Excluir" />
                  </div>
                </div>
                <p class="size-12 neutral-60">
                  {{ card.nomeImpresso }} |
                  {{ getLabel(dominios.bandeirasCartao, card.bandeiraId) }}
                </p>
              </div>
            </div>

            <button
              v-if="!isCardFormOpen"
              type="button"
              @click="openCardForm"
              class="btn btn--sm btn--secondary btn--fit"
            >
              <img :src="iconAddWhite" alt="" />
              Adicionar cartão
            </button>

            <div v-if="isCardFormOpen" class="card-form-container">
              <div class="register-form">
                <div class="field">
                  <label class="field__label">Nome impresso no cartão</label>
                  <input type="text" class="input" v-model="cardForm.nomeImpresso" />
                </div>

                <div class="form-row">
                  <div class="field">
                    <label class="field__label">Número</label>
                    <input
                      type="text"
                      class="input"
                      placeholder="0000 0000 0000 0000"
                      v-model="cardForm.numeroCartao"
                      @input="cardForm.numeroCartao = normalizeCardNumber($event.target.value)"
                    />
                  </div>
                  <div class="field" style="flex: 0 0 120px">
                    <label class="field__label">Validade</label>
                    <input
                      type="text"
                      class="input"
                      placeholder="MM/AAAA"
                      v-model="cardForm.dataValidade"
                      @input="formatCardDate($event)"
                    />
                  </div>
                </div>

                <div class="form-row">
                  <div class="field">
                    <label class="field__label">Código de segurança (CVV)</label>
                    <input
                      type="text"
                      class="input"
                      placeholder="000"
                      v-model="cardForm.codigoSeguranca"
                      @input="
                        cardForm.codigoSeguranca = onlyNumbers($event.target.value).slice(0, 4)
                      "
                    />
                  </div>
                  <div class="field">
                    <label class="field__label">Bandeira</label>
                    <div class="dropdown" :class="{ 'dropdown--open': dropdowns.bandeiraId }">
                      <div class="dropdown__header" @click.stop="toggleDropdown('bandeiraId')">
                        <span
                          class="dropdown__selected"
                          :class="{ 'dropdown__selected--placeholder': !cardForm.bandeiraId }"
                        >
                          {{
                            getLabel(dominios.bandeirasCartao, cardForm.bandeiraId) || 'Selecione'
                          }}
                        </span>
                        <div class="dropdown__icon">
                          <img :src="iconArrowDown" class="arrow-icon" />
                        </div>
                      </div>
                      <div class="dropdown__list" v-show="dropdowns.bandeiraId">
                        <div
                          v-for="item in dominios.bandeirasCartao"
                          :key="item.id"
                          class="dropdown__option"
                          @click="selectOption('bandeiraId', cardForm, 'bandeiraId', item.id)"
                        >
                          {{ item.label }}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div v-if="isFirstOrOnlyCard" class="form-row" style="margin-top: 16px">
                  <span class="size-14 primary-100 fw-bold"
                    >★ Este será o seu cartão preferencial</span
                  >
                </div>

                <div
                  v-else
                  class="checkbox-container"
                  style="margin-top: 16px"
                  @click="cardForm.preferencial = !cardForm.preferencial"
                >
                  <input type="checkbox" class="checkbox-input" :checked="cardForm.preferencial" />
                  <span class="checkmark"></span>
                  <span class="size-14 neutral-80">Definir como cartão preferencial</span>
                </div>

                <div class="form-row" style="gap: 12px; margin-top: 16px">
                  <button
                    type="button"
                    @click="closeCardForm"
                    class="btn btn--sm btn--white-secondary"
                  >
                    Cancelar
                  </button>
                  <button type="button" @click="saveCard" class="btn btn--sm btn--primary">
                    Salvar
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="form-footer">
            <button type="submit" class="btn btn--lg btn--primary btn-save" :disabled="isLoading">
              <img :src="iconSaveWhite" alt="" />
              {{ isLoading ? 'Salvando...' : 'Salvar conta' }}
            </button>
          </div>
        </form>
      </div>
    </section>
    <section class="register-section-image register-bg-image"></section>
  </main>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import { CadastroController } from '../../controllers/cliente/cadastro.controller'
import { DominioController } from '../../controllers/shared/dominio.controller'

import {
  normalizeCPF,
  normalizeCEP,
  normalizePhone,
  normalizeCardNumber,
  normalizeDate,
  onlyNumbers,
} from '../../utils/masks.ts'

import iconArrowLeft from '../../assets/icons/arrow-left-secondary.svg'
import iconArrowDown from '../../assets/icons/arrow-down-secondary.svg'
import iconEyeOn from '../../assets/icons/eye-on-secondary.svg'
import iconEyeOff from '../../assets/icons/eye-off-secondary.svg'
import iconAddWhite from '../../assets/icons/add-white.svg'
import iconSaveWhite from '../../assets/icons/save-white.svg'
import iconEdit from '../../assets/icons/edit-secondary.svg'
import iconTrash from '../../assets/icons/trash-danger.svg'

const router = useRouter()
const isLoading = ref(false)

const dominios = reactive({
  generos: [],
  tiposTelefone: [],
  tiposResidencia: [],
  tiposEndereco: [],
  tiposLogradouro: [],
  bandeirasCartao: [],
  estados: [],
  paises: [],
})

const getLabel = (array, valueOrId) => {
  if (!array || array.length === 0 || !valueOrId) return ''
  const item = array.find((i) => i.value === valueOrId || i.id === valueOrId)
  return item ? item.label : valueOrId
}

onMounted(async () => {
  try {
    const result = await DominioController.getAll()
    if (result.success && result.data) {
      if (result.data.generos) dominios.generos = result.data.generos
      if (result.data.tiposTelefone) dominios.tiposTelefone = result.data.tiposTelefone
      if (result.data.tiposResidencia) dominios.tiposResidencia = result.data.tiposResidencia
      if (result.data.tiposEndereco) dominios.tiposEndereco = result.data.tiposEndereco
      if (result.data.tiposLogradouro) dominios.tiposLogradouro = result.data.tiposLogradouro
      if (result.data.bandeirasCartao) dominios.bandeirasCartao = result.data.bandeirasCartao
      if (result.data.estados) dominios.estados = result.data.estados
      if (result.data.paises) dominios.paises = result.data.paises
    }
  } catch (error) {
    console.error('Erro na requisição dos domínios:', error)
  }
})

const form = reactive({
  nome: '',
  email: '',
  cpf: '',
  dataNascimento: '',
  genero: '',
  tipoTelefone: '',
  ddd: '',
  numeroTelefone: '',
  senha: '',
  confirmarSenha: '',
})

const isPasswordVisible = ref(false)
const isConfirmPasswordVisible = ref(false)

const dropdowns = reactive({
  genero: false,
  tipoTelefone: false,
  tipoResidencia: false,
  tipoEndereco: false,
  tipoLogradouro: false,
  bandeiraId: false,
  nomeEstado: false,
  nomePais: false,
})

const toggleDropdown = (key) => {
  Object.keys(dropdowns).forEach((k) => {
    if (k !== key) dropdowns[k] = false
  })
  dropdowns[key] = !dropdowns[key]
}

const selectOption = (dropdownKey, targetObj, targetProp, value) => {
  targetObj[targetProp] = value
  dropdowns[dropdownKey] = false
}

const closeAllDropdowns = () => {
  Object.keys(dropdowns).forEach((k) => {
    dropdowns[k] = false
  })
}

const addresses = ref([])
const isAddressFormOpen = ref(false)
let editingAddressId = null

const addressForm = reactive({
  nomeIdentificacao: '',
  tipoResidencia: '',
  tipoEndereco: '',
  tipoLogradouro: '',
  logradouro: '',
  numero: '',
  bairro: '',
  nomeCidade: '',
  nomeEstado: '',
  nomePais: '',
  cep: '',
  observacoes: '',
})

const resetAddressForm = () => {
  Object.keys(addressForm).forEach((k) => (addressForm[k] = ''))
  editingAddressId = null
}

const openAddressForm = () => {
  resetAddressForm()
  isAddressFormOpen.value = true
}

const closeAddressForm = () => {
  isAddressFormOpen.value = false
  resetAddressForm()
}

const saveAddress = () => {
  if (!addressForm.nomeIdentificacao || !addressForm.logradouro)
    return alert('Preencha os dados do endereço!')

  if (editingAddressId) {
    const index = addresses.value.findIndex((a) => a.id === editingAddressId)
    if (index !== -1) addresses.value[index] = { ...addressForm, id: editingAddressId }
  } else {
    addresses.value.push({ ...addressForm, id: Date.now() })
  }
  closeAddressForm()
}

const editAddress = (addr) => {
  editingAddressId = addr.id
  Object.assign(addressForm, addr)
  isAddressFormOpen.value = true
}

const removeAddress = (id) => {
  addresses.value = addresses.value.filter((a) => a.id !== id)
}

const cards = ref([])
const isCardFormOpen = ref(false)
let editingCardId = null

const cardForm = reactive({
  numeroCartao: '',
  nomeImpresso: '',
  codigoSeguranca: '',
  dataValidade: '',
  bandeiraId: '',
  preferencial: false,
})

const formatCardDate = (event) => {
  let v = onlyNumbers(event.target.value).slice(0, 6)
  if (v.length >= 3) {
    v = v.replace(/(\d{2})(\d{1,4})/, '$1/$2')
  }
  cardForm.dataValidade = v
}

const isFirstOrOnlyCard = computed(() => {
  return (
    cards.value.length === 0 || (cards.value.length === 1 && editingCardId === cards.value[0].id)
  )
})

const resetCardForm = () => {
  Object.keys(cardForm).forEach((k) => (cardForm[k] = ''))
  cardForm.preferencial = false
  editingCardId = null
}

const openCardForm = () => {
  resetCardForm()
  isCardFormOpen.value = true
}

const closeCardForm = () => {
  isCardFormOpen.value = false
  resetCardForm()
}

const saveCard = () => {
  if (!cardForm.numeroCartao || !cardForm.bandeiraId) return alert('Preencha os dados do cartão!')

  if (isFirstOrOnlyCard.value) {
    cardForm.preferencial = true
  }

  if (cardForm.preferencial) {
    cards.value.forEach((c) => (c.preferencial = false))
  } else {
    const hasOtherPreferred = cards.value.some((c) => c.id !== editingCardId && c.preferencial)
    if (!hasOtherPreferred) {
      cardForm.preferencial = true
    }
  }

  if (editingCardId) {
    const index = cards.value.findIndex((c) => c.id === editingCardId)
    if (index !== -1) cards.value[index] = { ...cardForm, id: editingCardId }
  } else {
    cards.value.push({ ...cardForm, id: Date.now() })
  }
  closeCardForm()
}

const editCard = (card) => {
  editingCardId = card.id
  Object.assign(cardForm, card)
  isCardFormOpen.value = true
}

const removeCard = (id) => {
  cards.value = cards.value.filter((c) => c.id !== id)
  if (cards.value.length > 0 && !cards.value.some((c) => c.preferencial)) {
    cards.value[0].preferencial = true
  }
}

const handleRegister = async () => {
  if (form.senha !== form.confirmarSenha) {
    return alert('As senhas não coincidem!')
  }

  isLoading.value = true

  const formData = {
    ...form,
    enderecos: addresses.value,
    cartoes: cards.value,
  }

  try {
    const payload = ClienteModel.toCreatePayload(formData)
    const result = await CadastroController.register(payload)

    if (result.success) {
      alert('Cadastro realizado com sucesso!')
      router.push('/login')
    } else {
      alert(result.message || 'Erro ao realizar cadastro.')
    }
  } catch (error) {
    console.error('Erro no cadastro:', error)
    alert('Ocorreu um erro inesperado ao se comunicar com o servidor.')
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.register-main {
  display: flex;
  height: 100vh;
  overflow: hidden;
}
.register-section-content {
  flex: 1;
  min-width: 0;
}
.register-section-image {
  flex: 1;
  min-width: 0;
}
.section--scroll {
  overflow-y: auto;
  padding: 40px 20px;
  scrollbar-width: thin;
  scrollbar-color: var(--primary-40) var(--white);
}
.section--scroll::-webkit-scrollbar {
  width: 8px;
}
.section--scroll::-webkit-scrollbar-thumb {
  background-color: var(--primary-40);
  border-radius: 10px;
}
.back-container {
  width: 100%;
  height: 26px;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 24px;
}
.register-container {
  max-width: 560px;
  width: 100%;
  margin: 0 auto;
}
.register-header {
  margin-bottom: 32px;
}
.register-header p {
  margin-top: 8px;
}
.register-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.form-row {
  display: flex;
  gap: 16px;
}
.form-row .field {
  flex: 1;
}
.phone-row .flex-1 {
  flex: 1;
}
.phone-row .flex-3 {
  flex: 3;
}
.password-requirements {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: -8px;
  padding-left: 0;
}
.card-selection {
  border: 1px solid var(--primary-20);
  border-radius: 8px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.btn--fit {
  width: fit-content;
  padding: 0 24px;
}
.form-footer {
  display: flex;
  justify-content: center;
  margin-top: 20px;
  margin-bottom: 40px;
}
.btn-save {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}
.register-bg-image {
  background-image: url('../../assets/img/login-bg.png');
  background-size: cover;
  background-position: center;
}
.address-item {
  padding: 12px 0;
  border-bottom: 1px solid var(--neutral-20);
}
.address-item:last-child {
  border-bottom: none;
}
.address-item__actions {
  display: flex;
  gap: 8px;
}
.address-item__actions img {
  width: 18px;
  cursor: pointer;
}
.address-form-container {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px dashed var(--primary-20);
}
.card-item {
  padding: 12px 0;
  border-bottom: 1px solid var(--neutral-20);
}
.card-item:last-child {
  border-bottom: none;
}
.card-form-container {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px dashed var(--primary-20);
}
.checkbox-container {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

@media (max-width: 768px) {
  .register-section-image {
    display: none;
  }
  .form-row {
    flex-direction: column;
    gap: 20px;
  }
}
</style>
