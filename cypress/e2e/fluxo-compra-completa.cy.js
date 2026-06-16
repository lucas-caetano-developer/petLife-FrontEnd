describe('Fluxo Master: Compra Completa + Aprovação e Entrega Admin', () => {
  const cliente = { email: 'cypress@cypress.com', password: 'Cypress@123' }
  const admin = { email: 'admin@lifepet.com', password: 'Admin@123' }

  const address = {
    apelido: 'Minha Casa',
    tipoResidencia: 'Casa',
    tipoEndereco: 'Ambos',
    tipoLogradouro: 'Rua',
    logradouro: 'Rua Exemplo',
    numero: '123',
    bairro: 'Centro',
    cidade: 'Suzano',
    estado: 'São paulo',
    pais: 'Brasil',
    cep: '12345678',
  }

  const card = {
    nome: 'CYPRESS TESTE',
    numero: '1234567812345678',
    validade: '062030',
    codigoSeguranca: '123',
    bandeira: 'Elo',
  }

  const card2 = {
    nome: 'CYPRESS TESTE DOIS',
    numero: '5584480274937553',
    validade: '062030',
    codigoSeguranca: '123',
    bandeira: 'Elo',
  }

  const termoBusca = 'Ração'
  const cupomPromocional = 'AUTO-372546-831'
  const cupomTroca = 'TRC-MANUAL-2-58524'

  beforeEach(() => {
    cy.visit('http://localhost:5173/')
  })

  const preencherCampo = (label, valor) => {
    cy.contains('.field__label', new RegExp(`^\\s*${label}`, 'i'))
      .closest('.field')
      .within(() => {
        cy.get('input').should('be.visible').clear().type(valor, { delay: 200 })
      })
  }

  const selecionarDropdown = (label, opcao) => {
    cy.contains('.field__label', new RegExp(`^\\s*${label}`, 'i'))
      .closest('.field')
      .within(() => {
        cy.get('.dropdown__header').should('be.visible').click()
        cy.wait(1000)
        cy.contains('.dropdown__option', opcao).scrollIntoView().should('be.visible').click()
      })
  }

  it('deve realizar compra (cliente) e despachar/entregar (admin)', () => {
    let alertaDisparado = false
    cy.on('window:alert', (texto) => {
      console.log('Alerta capturado:', texto)
      if (texto.toLowerCase().includes('mínimo') || texto.includes('R$ 10')) {
        alertaDisparado = true
      }
    })

    cy.get('#emailInput').type(cliente.email, { delay: 200 })
    cy.get('#passwordInput').type(cliente.password, { delay: 200 })

    cy.wait(1000)
    cy.get('button[type="submit"]').click()
    cy.url().should('include', '/cliente/loja')

    cy.wait(1000)
    cy.get('.input--search').type(`${termoBusca}{enter}`, { delay: 200 })
    cy.wait(1000)
    cy.get('.product-item', { timeout: 10000 }).first().find('.btn--lg.btn--primary').click()

    cy.wait(1000)
    cy.contains('button', /adicionar/i).click()

    cy.get('body').then(($body) => {
      if ($body.find('.modal-box').length > 0) {
        cy.wait(1000)
        cy.contains('button', 'Entendido').click()
      }
    })

    cy.url().should('include', '/cliente/carrinho')
    cy.wait(1000)
    cy.contains('button', 'Ir para pagamento').click()

    cy.wait(1000)
    cy.contains('button', '+ Adicionar endereço').should('be.visible').click()

    preencherCampo('Apelido', address.apelido)
    selecionarDropdown('Tipo de residência', address.tipoResidencia)
    selecionarDropdown('Tipo de endereço', address.tipoEndereco)
    selecionarDropdown('Tipo de logradouro', address.tipoLogradouro)
    preencherCampo('Logradouro', address.logradouro)
    preencherCampo('Número', address.numero)
    preencherCampo('Bairro', address.bairro)
    preencherCampo('Cidade', address.cidade)
    selecionarDropdown('Estado', address.estado)
    selecionarDropdown('País', address.pais)
    preencherCampo('CEP', address.cep)

    cy.contains('span', 'Salvar este endereço na minha conta')
      .scrollIntoView()
      .should('be.visible')
      .click()

    cy.get('body').click(0, 0)
    cy.wait(1000)
    cy.contains('button', 'Salvar').should('not.be.disabled').click()
    cy.contains('h3', 'Novo Endereço').should('not.exist')

    cy.wait(1000)
    cy.contains('h3', 'Cupom Promocional')
      .parent()
      .find('input')
      .type(cupomPromocional, { delay: 200 })
    cy.wait(1000)
    cy.contains('h3', 'Cupom Promocional')
      .parent()
      .contains('button', 'Aplicar')
      .should('not.be.disabled')
      .click()
    cy.contains('aplicado!', { matchCase: false, timeout: 10000 }).should('be.visible')

    cy.wait(1000)
    cy.get('input[placeholder="Código da troca"]').type(cupomTroca, { delay: 200 })
    cy.wait(1000)
    cy.get('[data-cy="btn-adicionar-troca"]').should('not.be.disabled').click()
    cy.contains(cupomTroca, { matchCase: false, timeout: 10000 }).should('be.visible')

    cy.wait(1000)
    cy.contains('button', '+ Adicionar cartão').should('be.visible').click()
    preencherCampo('Nome impresso', card.nome)
    preencherCampo('Número', card.numero)
    preencherCampo('Validade', card.validade)
    preencherCampo('Código de segurança', card.codigoSeguranca)
    selecionarDropdown('Bandeira', card.bandeira)

    cy.contains('span', 'Salvar este cartão na minha conta').scrollIntoView().click()
    cy.get('body').click(0, 0)
    cy.wait(1000)
    cy.contains('button', 'Salvar').should('not.be.disabled').click()
    cy.contains('h3', 'Novo Cartão').should('not.exist')

    cy.wait(1000)
    cy.contains('button', '+ Adicionar cartão').should('be.visible').click()
    preencherCampo('Nome impresso', card2.nome)
    preencherCampo('Número', card2.numero)
    preencherCampo('Validade', card2.validade)
    preencherCampo('Código de segurança', card2.codigoSeguranca)
    selecionarDropdown('Bandeira', card2.bandeira)

    cy.contains('span', 'Salvar este cartão na minha conta').scrollIntoView().click()
    cy.get('body').click(0, 0)
    cy.wait(1000)
    cy.contains('button', 'Salvar').should('not.be.disabled').click()
    cy.contains('h3', 'Novo Cartão').should('not.exist')

    cy.wait(1000)
    cy.contains('span', 'Total do Pedido')
      .siblings('.fw-bold')
      .invoke('text')
      .then((textoMoeda) => {
        const total = parseFloat(textoMoeda.replace('R$', '').replace(/\./g, '').replace(',', '.'))

        const totalCentavos = Math.round(total * 100)
        const valorCincoReais = '500'
        const valorResto = (totalCentavos - 500).toString()
        const metade1 = Math.floor(totalCentavos / 2).toString()
        const metade2 = (totalCentavos - Math.floor(totalCentavos / 2)).toString()

        cy.get('.input-money').first().clear()
        cy.get('.input-money').last().clear()

        cy.get('.input-money').first().type(valorCincoReais, { delay: 200 })
        cy.get('.input-money').last().type(valorResto, { delay: 200 })

        cy.get('body').click(0, 0)
        cy.wait(1500)

        cy.intercept('POST', '**/api/checkout').as('tentativaErro')

        cy.contains('button', 'Finalizar compra').should('not.be.disabled').click()

        cy.wait('@tentativaErro')

        cy.wait(500)

        cy.wrap(null).then(() => {
          expect(alertaDisparado, 'O alerta de R$ 10 mínimos deve ser disparado').to.be.true
        })

        cy.get('.input-money').first().clear()
        cy.get('.input-money').last().clear()

        cy.get('.input-money').first().type(metade1, { delay: 200 })
        cy.get('.input-money').last().type(metade2, { delay: 200 })

        cy.get('body').click(0, 0)
      })

    cy.wait(1500)
    cy.get('[data-cy="btn-finalizar-compra"]')
      .scrollIntoView()
      .should('be.visible')
      .should('not.be.disabled')
      .click()

    cy.url().should('include', '/cliente/sucesso', { timeout: 10000 })
    cy.wait(1500)

    cy.contains('h2', 'Detalhes do pedido #')
      .invoke('text')
      .then((texto) => {
        const match = texto.match(/pedido #(\d+)/i)
        expect(match).to.not.be.null

        const novoId = match[1]
        cy.log(`🎉 NOVO PEDIDO CAPTURADO PARA O ADMIN: ${novoId}`)
        cy.wrap(novoId).as('novoPedidoId')
      })

    cy.get('a[title="Meu Perfil"]').click({ force: true })
    cy.wait(1500)

    cy.contains('.form-actions button', 'Sair da conta').click()
    cy.wait(1000)

    cy.contains('h2', 'Sair da conta?').should('be.visible')
    cy.get('.modal-box').contains('button', 'Sair da conta').click()
    cy.wait(1500)

    cy.get('#emailInput').type(admin.email, { delay: 200 })
    cy.get('#passwordInput').type(admin.password, { delay: 200 })
    cy.wait(1000)
    cy.get('button[type="submit"]').click()

    cy.url().should('include', '/admin/dashboard')
    cy.wait(1000)

    cy.contains('.admin-sidebar__link', 'Pedidos').click()
    cy.url().should('include', '/admin/pedidos/listagem')
    cy.wait(2000)

    cy.contains('button', 'Filtro').click()
    cy.contains('.modal-box h3', 'Filtro').should('be.visible')
    cy.wait(1500)

    cy.get('@novoPedidoId').then((id) => {
      cy.get('.modal-box').find('input').first().clear().type(id, { delay: 200 })
    })

    cy.get('.modal-box').contains('button', 'Filtrar').click()
    cy.wait(2000)

    cy.get('button.action-view').first().click()
    cy.url().should('include', '/admin/pedidos/detalhes')
    cy.wait(2000)

    cy.contains('button', 'Despachar pedido').should('be.visible').click()
    cy.wait(1500)

    cy.contains('h2', 'Ação realizada!').should('be.visible')
    cy.contains('button', 'OK').click()
    cy.wait(1500)

    cy.contains('button', 'Indicar entrega').should('be.visible').click()
    cy.wait(1500)

    cy.contains('h2', 'Indicar entrega').should('be.visible')
    cy.contains('button', 'Sim, confirmar').click()
    cy.wait(1500)

    cy.contains('h2', 'Ação realizada!').should('be.visible')
    cy.contains('button', 'OK').click()
    cy.wait(1500)

    cy.contains('button', 'Histórico de Movimentações').should('be.visible').click()
    cy.wait(2000)

    cy.contains('.timeline-content', 'Entregue', { matchCase: false }).should('be.visible')
  })
})
