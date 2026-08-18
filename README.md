# 🛍️ NEXUS Store - Catálogo & E-commerce Comercial Full-Stack

Plataforma profissional de catálogo de vendas e e-commerce de alto padrão, desenvolvida com separação estrita entre **Frontend** e **Backend**, arquitetura em camadas (**Clean / Layered Architecture**), ORM moderno (**Prisma ORM** com suporte a PostgreSQL/SQLite), autenticação **JWT com controle de acesso baseado em funções (RBAC)**, trilha de auditoria completa de logins/sessões, e conformidade com as diretrizes de segurança **OWASP Top 10**.

---

## 🔐 Credenciais Padrão Pré-configuradas

| Perfil | E-mail | Senha | Acesso / Permissões |
| :--- | :--- | :--- | :--- |
| **Administrador Master** | `admin@catalogo.com` | `Admin@123456` | Acesso total ao painel restrito `/admin` (Dashboard, CRUD de produtos, gestão de pedidos e logs de auditoria). |
| **Cliente Comprador** | `cliente@exemplo.com` | `Cliente@123456` | Navegação pública, carrinho, checkout protegido e acompanhamento de compras em `/my-orders`. |
| **Google Sign-In** | *(Botão de 1 clique)* | *(OAuth Token)* | Autenticação instantânea com perfil do Google. |

---

## 🏗️ Arquitetura do Projeto

```text
catalog-store/
├── backend/                        # API RESTful Node.js + Express
│   ├── prisma/
│   │   ├── schema.prisma           # Esquemas de Banco: User, LoginLog, Product, Category, Order, OrderItem
│   │   └── seed.js                 # Seed com admin, categorias e produtos com fotos HD
│   ├── src/
│   │   ├── config/                 # Prisma client singleton, variáveis de ambiente seguras
│   │   ├── controllers/            # Auth, Product, Order, Admin
│   │   ├── middlewares/            # RateLimiter (Global + Auth), JWT Auth, AdminRBAC, ErrorHandler, Zod Validator
│   │   ├── routes/                 # authRoutes, productRoutes, orderRoutes, adminRoutes
│   │   ├── services/               # Regras de negócio, cálculo seguro de valores, auditoria
│   │   ├── utils/                  # Bcrypt password hashing, JWT generator, Api standard response
│   │   ├── app.js                  # Express com Helmet, CORS restrito e Rate Limiting
│   │   └── server.js               # Servidor HTTP com Graceful Shutdown
│   ├── .env.example
│   └── package.json
│
└── frontend/                       # SPA React 18 + Vite
    ├── src/
    │   ├── components/             # Navbar, Footer, ProductCard, CartDrawer, Modal, GoogleAuth, ProtectedRoute, AdminLayout
    │   ├── context/                # AuthContext (JWT/Google), CartContext (frete/estoque), ToastContext, ThemeContext
    │   ├── pages/                  # Catalog, ProductDetail, Checkout, Login, Register, MyOrders, Admin (Dashboard/Products/Orders/Logs)
    │   ├── services/               # api.js (token interceptor), authService, productService, orderService, adminService
    │   ├── styles/                 # theme.css (Dark/Light tokens, glassmorphism), index.css
    │   ├── App.jsx                 # Roteamento completo
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## 🛡️ Medidas de Segurança Implementadas (OWASP Top 10)

1. **Proteção contra Força Bruta & DDoS (Rate Limiting)**:
   - **Global Rate Limiter**: 150 requisições / 15 min por IP em toda a API (`/api/*`).
   - **Strict Rate Limiter**: 15 tentativas / 15 min em endpoints sensíveis (`/api/auth/*` e `/api/orders`).
2. **Criptografia de Senhas**: `bcryptjs` com fator de custo 12.
3. **Assinatura Criptográfica de Sessões**: Tokens `JWT` com expiração de 7 dias e payload protegido.
4. **Trilha de Auditoria (Audit Trail)**: Cada login (sucesso ou falha) registra IP, User-Agent, método e data/hora no banco de dados (`login_logs`).
5. **Prevenção contra SQL Injection**: Consultas parametrizadas tipadas pelo **Prisma ORM**.
6. **Prevenção de Adulteração de Valores**: Subtotais, descontos e estoques são validados e calculados no servidor durante o checkout, impedindo manipulações pelo cliente.
7. **Cabeçalhos de Segurança**: `helmet` configurando CSP, HSTS e proteção anti-clickjacking.
8. **CORS Estrito**: Apenas origens autorizadas são permitidas.

---

## 🚀 Como Executar Localmente

### 1. Backend (Porta 5000):
```bash
cd backend
npm install
npm run setup    # Executa prisma generate, push e popula o banco com o seed inicial
npm run dev      # Inicia a API em http://localhost:5000
```

### 2. Frontend (Porta 5173):
```bash
cd frontend
npm install
npm run dev      # Inicia a aplicação React em http://localhost:5173
```

---

## ☁️ Guia de Publicação em Produção / Venda Comercial

### Passo 1: Criar Banco PostgreSQL Gratuito
1. Crie uma conta no **[Neon.tech](https://neon.tech)** ou **[Supabase.com](https://supabase.com)**.
2. Copie a string de conexão (`DATABASE_URL`).

### Passo 2: Publicar o Backend (Render / Railway / Fly.io)
1. Conecte o repositório do backend na plataforma de nuvem.
2. Defina as Variáveis de Ambiente:
   - `DATABASE_URL`: URL do seu PostgreSQL da nuvem.
   - `JWT_SECRET`: Uma chave secreta longa (ex: gerada aleatoriamente).
   - `NODE_ENV`: `production`.
   - `CORS_ORIGIN`: URL onde o frontend estará hospedado.
3. No comando de build: `npm run setup && npm start`.

### Passo 3: Publicar o Frontend (Vercel / Netlify)
1. Conecte a pasta `frontend` na **[Vercel](https://vercel.com)**.
2. Defina a variável de ambiente:
   - `VITE_API_URL`: URL do seu backend em produção (ex: `https://api-sua-loja.onrender.com/api`).
3. Clique em **Deploy**. Sua loja estará 100% online com HTTPS e pronta para faturar!
