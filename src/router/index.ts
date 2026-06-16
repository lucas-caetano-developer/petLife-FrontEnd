import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/Login.vue'
import CadastroView from '../views/cliente/Cadastro.vue'
import ClienteLayout from '../layouts/ClienteLayout.vue'
import AdminLayout from '../layouts/AdminLayout.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/cadastro',
      name: 'cadastro',
      component: CadastroView,
    },
    {
      path: '/cliente',
      component: ClienteLayout,
      redirect: '/cliente/home',
      meta: { requiresAuth: true, role: 'CLIENTE' },
      children: [
        {
          path: 'home',
          name: 'home',
          component: () => import('../views/cliente/Home.vue'),
        },
        {
          path: 'loja',
          name: 'loja',
          component: () => import('../views/cliente/Loja.vue'),
        },
        {
          path: 'carrinho',
          name: 'carrinho',
          component: () => import('../views/cliente/Carrinho.vue'),
        },
        {
          path: 'notificacoes',
          name: 'notificacoes',
          component: () => import('../views/cliente/Notificacoes.vue'),
        },
        {
          path: 'checkout',
          name: 'checkout',
          component: () => import('../views/cliente/Checkout.vue'),
        },
        {
          path: 'sucesso',
          name: 'sucesso',
          component: () => import('../views/cliente/Sucesso.vue'),
        },
        {
          path: 'meus-pedidos',
          name: 'meus-pedidos',
          component: () => import('../views/cliente/MeusPedidos.vue'),
        },
        {
          path: 'cupons',
          name: 'cupons',
          component: () => import('../views/cliente/Cupons.vue'),
        },
        {
          path: 'produto/:id',
          name: 'produto-detalhes',
          component: () => import('../views/cliente/DetalhesProduto.vue'),
        },
        {
          path: 'perfil',
          name: 'perfil',
          component: () => import('../views/cliente/Perfil.vue'),
          redirect: '/cliente/perfil/dados',
          children: [
            {
              path: 'dados',
              name: 'perfil-dados',
              component: () => import('../views/cliente/PerfilDados.vue'),
            },
            {
              path: 'enderecos',
              name: 'perfil-enderecos',
              component: () => import('../views/cliente/PerfilEnderecos.vue'),
            },
            {
              path: 'cartoes',
              name: 'perfil-cartoes',
              component: () => import('../views/cliente/PerfilCartoes.vue'),
            },
            {
              path: 'cupons',
              name: 'perfil-cupons',
              component: () => import('../views/cliente/PerfilCupons.vue'),
            },
            {
              path: 'senha',
              name: 'perfil-senha',
              component: () => import('../views/cliente/PerfilSenha.vue'),
            },
          ],
        },
      ],
    },

    {
      path: '/admin',
      component: AdminLayout,
      redirect: '/admin/dashboard',
      meta: { requiresAuth: true, role: 'ADMIN' },
      children: [
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('../views/admin/Dashboard.vue'),
        },
        {
          path: 'clientes/listagem',
          name: 'clientes-listagem',
          component: () => import('../views/admin/ClientesListagem.vue'),
        },
        {
          path: 'clientes/detalhes/:id',
          name: 'clientes-detalhes',
          component: () => import('../views/admin/ClientesDetalhes.vue'),
        },
        {
          path: 'clientes/rankings',
          name: 'clientes-rankings',
          component: () => import('../views/admin/Rankings.vue'),
        },
        {
          path: 'produtos/listagem',
          name: 'produtos-listagem',
          component: () => import('../views/admin/ProdutosListagem.vue'),
        },
        {
          path: 'produtos/criar',
          name: 'produtos-criar',
          component: () => import('../views/admin/ProdutosCriar.vue'),
        },
        {
          path: 'produtos/detalhes/:id',
          name: 'produtos-detalhes',
          component: () => import('../views/admin/ProdutosDetalhes.vue'),
        },
        {
          path: 'estoque/listagem',
          name: 'estoque-listagem',
          component: () => import('../views/admin/EstoqueListagem.vue'),
        },
        {
          path: 'estoque/detalhes/:id',
          name: 'estoque-detalhes',
          component: () => import('../views/admin/EstoqueDetalhes.vue'),
        },
        {
          path: 'estoque/entrada',
          name: 'estoque-entrada',
          component: () => import('../views/admin/EstoqueEntrada.vue'),
        },
        {
          path: 'pedidos/listagem',
          name: 'admin-pedidos-listagem',
          component: () => import('../views/admin/PedidosListagem.vue'),
        },
        {
          path: 'pedidos/detalhes/:id',
          name: 'admin-pedidos-detalhes',
          component: () => import('../views/admin/PedidosDetalhes.vue'),
        },
        {
          path: 'cupons/listagem',
          name: 'admin-cupons-listagem',
          component: () => import('../views/admin/CuponsListagem.vue'),
        },
        {
          path: 'dominios',
          name: 'admin-dominios',
          component: () => import('../views/admin/Dominios.vue'),
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

export default router
