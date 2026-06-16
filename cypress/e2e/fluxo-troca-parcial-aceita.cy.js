describe('Fluxo Completo de Solicitação e Aprovação de Troca', () => {
  const cliente = { email: 'cypress@cypress.com', password: 'Cypress@123' }
  const admin = { email: 'admin@lifepet.com', password: 'Admin@123' }

  const pedidoIdOriginal = '247'

  let numeroPedidoTroca = ''

  beforeEach(() => {
    cy.visit('http://localhost:5173/')
  })

  it('deve solicitar troca (cliente), aprovar (admin) e validar status (cliente)', () => {
    cy.get('#emailInput').type(cliente.email, { delay: 200 })
    cy.get('#passwordInput').type(cliente.password, { delay: 200 })
    cy.wait(1500)
    cy.get('button[type="submit"]').click()
    cy.url().should('include', '/cliente/loja')
    cy.wait(1500)

    cy.contains('.nav-link', 'Meus pedidos').click()
    cy.wait(1500)

    cy.contains('.tab-btn', 'Finalizado').click()
    cy.wait(1500)

    cy.contains('.info-header span', new RegExp(`^ID:\\s*${pedidoIdOriginal}$`))
      .parents('.order-card')
      .contains('button', 'Detalhes do pedido')
      .click()
    cy.wait(1500)

    cy.contains('button', 'Solicitar Troca').should('be.visible').click()
    cy.wait(1500)

    cy.get('.troca-item-card .checkbox-container input[type="checkbox"]')
      .first()
      .check({ force: true })
    cy.wait(500)

    cy.get('.troca-item-body input[type="number"]').first().clear().type('1', { delay: 200 })
    cy.get('.troca-item-body textarea')
      .first()
      .type('Produto não atendeu às expectativas. Tamanho errado.', { delay: 50 })
    cy.wait(1500)

    cy.contains('button', 'Enviar Solicitação').should('not.be.disabled').click()

    cy.contains('Solicitação Enviada!', { timeout: 10000 }).should('be.visible')
    cy.wait(1500)

    cy.contains('Pedido #')
      .invoke('text')
      .then((texto) => {
        const match = texto.match(/Pedido #(\d+)/)
        expect(match, 'O texto com o número do pedido deve ser encontrado').to.not.be.null

        const numeroTroca = match[1]
        cy.log(`🎉 NOVO PEDIDO DE TROCA CAPTURADO: ${numeroTroca}`)

        cy.wrap(numeroTroca).as('numeroPedidoTroca')
      })

    cy.contains('button', 'Entendi').click()
    cy.wait(1500)

    cy.get('a[title="Meu Perfil"]').click({ force: true })
    cy.wait(1500)

    cy.contains('.form-actions button', 'Sair da conta').click()
    cy.wait(1500)

    cy.contains('h2', 'Sair da conta?').should('be.visible')
    cy.get('.modal-box').contains('button', 'Sair da conta').click()
    cy.wait(1500)

    cy.get('#emailInput').type(admin.email, { delay: 200 })
    cy.get('#passwordInput').type(admin.password, { delay: 200 })
    cy.wait(1500)
    cy.get('button[type="submit"]').click()
    cy.url().should('include', '/admin/dashboard')
    cy.wait(1500)

    cy.contains('.admin-sidebar__text', 'Pedidos').click()
    cy.wait(1500)

    cy.contains('button', 'Filtro').click()

    cy.contains('.modal-box h3', 'Filtro').should('be.visible')
    cy.wait(500)

    cy.get('@numeroPedidoTroca').then((numeroTroca) => {
      cy.contains('.field__label', 'Número do Pedido')
        .closest('.field')
        .find('input')
        .clear()
        .type(numeroTroca, { delay: 200 })
    })

    cy.get('.modal-box').contains('button', 'Filtrar').click()
    cy.wait(1500)

    cy.get('button.action-view').first().click()
    cy.url().should('include', '/admin/pedidos/detalhes')
    cy.wait(4000)

    cy.contains('button', 'Aceitar troca').should('be.visible').click()
    cy.wait(1500)

    cy.contains('h2', 'Ação realizada!').should('be.visible')
    cy.get('.modal-box').contains('button', 'OK').click()
    cy.wait(1500)

    cy.contains('button', 'Confirmar troca final').should('be.visible').click()
    cy.wait(1500)

    cy.contains('h2', 'Confirmar Troca Final').should('be.visible')
    cy.wait(2000)
    cy.get('.modal-box').contains('button', 'Finalizar Troca').click()
    cy.wait(1500)

    cy.contains('h2', 'Ação realizada!').should('be.visible')
    cy.get('.modal-box').contains('button', 'OK').click()
    cy.wait(1500)

    cy.contains('button', 'Histórico de Movimentações').click()
    cy.wait(3000)

    cy.contains('.admin-sidebar__text', 'Sair da conta').click({ force: true })
    cy.wait(1500)

    cy.get('#emailInput').type(cliente.email, { delay: 200 })
    cy.get('#passwordInput').type(cliente.password, { delay: 200 })
    cy.wait(1500)
    cy.get('button[type="submit"]').click()
    cy.wait(1500)

    cy.contains('.nav-link', 'Meus pedidos').click()
    cy.wait(1500)

    cy.contains('.tab-btn', 'Trocas').click()
    cy.wait(1500)

    cy.get('@numeroPedidoTroca').then((numeroTroca) => {
      cy.contains('.info-header span', new RegExp(`^ID:\\s*${numeroTroca}$`))
        .parents('.order-card')
        .contains('button', 'Detalhes do pedido')
        .click()
    })

    cy.wait(3000)
  })
})
