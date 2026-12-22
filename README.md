# NEXUS Store

E-commerce full stack com catálogo, checkout, rastreamento de entrega e painel administrativo.

**Back-end:** NestJS, TypeScript, PostgreSQL, Prisma, JWT · **Front-end:** React 18, Vite · **Testes:** Jest, Supertest

![Catálogo da loja](docs/catalogo.jpg)

| Painel administrativo | Rastreamento |
|---|---|
| ![Painel com receita, pedidos e estoque](docs/admin.jpg) | ![Linha do tempo da entrega](docs/rastreio.jpg) |

**[Abrir a loja](https://lojalucas.vercel.app/)**

> Loja de demonstração: não há integração com meio de pagamento, então nada é cobrado ou entregue. O checkout usa um endereço fictício fixo e não pede dados de cartão.

## Decisões técnicas

- **O servidor calcula os valores.** Preço, frete e total saem do banco; o que o navegador enviar é ignorado.
- **Estoque seguro com compras simultâneas.** A baixa só acontece se ainda houver unidades (`UPDATE ... WHERE stock >= quantidade`), dentro da transação. Em 8 compras simultâneas da última unidade, só uma é aceita.
- **Login com Google verificado no servidor.** O front-end envia só o ID token; a API confere assinatura, destinatário e e-mail verificado. Uma conta com senha nunca é vinculada automaticamente.
- **Configuração insegura impede a API de subir.** Segredo JWT ausente, curto ou de exemplo é recusado. O CORS nunca aceita qualquer origem.
- **Rastreamento público sem dados pessoais.** Códigos aleatórios, nome abreviado e sem endereço ou e-mail.
- **Outras proteções:** senhas com bcrypt (custo 12), 15 tentativas de login a cada 15 minutos por IP, 120 requisições por minuto no geral, Helmet e auditoria de acessos.

## Estrutura

```text
backend/
  src/auth        cadastro, login, JWT e Google
  src/products    catálogo e categorias
  src/orders      pedidos, valores e estoque
  src/tracking    rastreamento público e eventos
  src/admin       métricas e auditoria
  src/config      validação das variáveis de ambiente
  test/           testes de integração
frontend/
  src/pages       loja e painel administrativo
  src/context     autenticação, carrinho, tema e avisos
```

## Rodando localmente

Requer Node.js 20+ e Docker.

```bash
docker compose up -d             # PostgreSQL na porta 5433

cd backend
cp .env.example .env             # preencha JWT_SECRET (o comando está no arquivo)
npm install
npm run setup                    # cria as tabelas e os dados de exemplo
npm run dev                      # http://localhost:5000 (documentação em /api/docs)

# em outro terminal
cd frontend
npm install
npm run dev                      # http://localhost:5173
```

A tela de login tem atalhos para as contas de exemplo (cliente e admin), só em desenvolvimento.

> `npm run setup` apaga os dados do banco e recria os exemplos.

## Testes

```bash
cd backend && npm test
```

Os testes usam um banco separado (`nexus_test`) no mesmo PostgreSQL e também rodam no GitHub Actions a cada push.

## Publicando

1. **Banco:** crie um PostgreSQL (Neon ou Supabase, por exemplo).
2. **API (Render):** use o `backend/render.yaml` e defina `DATABASE_URL`, `CORS_ORIGIN` (endereço do front-end; o padrão é o desta loja) e `SEED_ADMIN_PASSWORD` (12+ caracteres). Em banco já populado o seed não apaga nada: só atualiza os produtos de exemplo que ainda têm o nome original.
3. **Front-end (Vercel):** publique a pasta `frontend` com `VITE_API_URL=https://sua-api/api`. Use `VITE_DEMO_MODE=true` para mostrar o atalho da conta de cliente.
4. **Google (opcional):** crie um ID de cliente OAuth e defina `GOOGLE_CLIENT_ID` na API e `VITE_GOOGLE_CLIENT_ID` no front-end.

## Fotos

As fotos dos produtos são do Wikimedia Commons, redimensionadas. O autor e a licença (CC BY ou CC BY-SA) aparecem na página de cada produto e em [`photoCredits.js`](frontend/src/data/photoCredits.js). As marcas pertencem aos seus donos.
