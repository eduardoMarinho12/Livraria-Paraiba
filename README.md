# Livraria Paraíba

Sistema web para catálogo público e gestão de produtos, categorias e estoque. O frontend React/Vite conversa com uma API REST em Express; somente a API acessa o PostgreSQL. O projeto não usa Docker.

## O que está implementado

- Vitrine pública com pesquisa integrada à API, gêneros gerados pelos produtos cadastrados, cards com capa, descrição, preço e estoque, destaques promocionais dinâmicos e carrinho persistente no navegador que respeita a quantidade disponível.
- Cadastro e login de clientes; senha armazenada com bcrypt. A sessão usa JWT com validade de 12 horas.
- Painel exclusivo de administrador: resumo, cadastro/edição/exclusão de livros e categorias, posição do estoque, alertas de estoque baixo, movimentações de entrada e saída com histórico.
- Autorização administrativa aplicada nas rotas do servidor. Saídas não podem deixar o estoque negativo. Categorias com produtos não podem ser excluídas. Ao excluir um livro, o histórico de movimentações de estoque associado também é removido após confirmação.
- Script SQL idempotente que cria tabelas/relacionamentos e categorias iniciais, sem inserir produtos fictícios.

## Requisitos

Node.js 20+ e npm. O modo local inicia um PostgreSQL embarcado persistente para desenvolvimento. A publicação usa PostgreSQL do Supabase.

## Desenvolvimento local

1. Extraia o ZIP e dê dois cliques em `INICIAR.bat`. Se preferir, execute `iniciar.ps1` com o PowerShell. Se Node.js não estiver instalado, o script tenta instalá-lo pelo `winget`; sem `winget`, instale Node.js 20+ em https://nodejs.org/ e execute novamente.
2. Na primeira execução, o npm baixa automaticamente as dependências do backend e do frontend. Mantenha a conexão com a internet durante a preparação.
3. Também é possível iniciar pelo terminal com `npm run dev`; as dependências ausentes são baixadas automaticamente.
4. Abra `http://localhost:5173`. API local: `http://localhost:3001/api`; verifique `http://localhost:3001/api/health`.

O banco de desenvolvimento é criado em `backend/data/local-postgres` e persiste entre execuções. Ele usa usuário/senha locais `postgres` / `postgres`; não exponha essa instância na rede. O primeiro acesso administrativo local usa `admin@livraria.local` / `ParaibaDev123!`. Essas credenciais são apenas para desenvolvimento local. Para produção, configure valores fortes e privados no Render e use a URL PostgreSQL do Supabase.

O script de inicialização cria o primeiro administrador somente quando ainda não há nenhum administrador. Ele não imprime a senha. No modo local, as credenciais de desenvolvimento acima são aplicadas automaticamente. Em produção, configure valores fortes e privados para `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` no Render; após a criação, remova as três variáveis do serviço.

## Supabase: criar e preparar PostgreSQL

1. Crie uma conta no Supabase e um projeto novo. Guarde a senha do banco em um gerenciador seguro.
2. No projeto, abra **Connect** e consulte **Database** para obter a connection string PostgreSQL. Use a conexão do pooler quando a conexão direta não funcionar por IPv4 ou pelos limites de conexão do plano. A string adequada é a URI PostgreSQL (`postgresql://...`), não a anon key nem a `service_role`.
3. Em **SQL Editor**, abra uma consulta e cole o conteúdo de `backend/src/database/schema.sql`, então execute. Alternativamente, com `DATABASE_URL` local configurada, rode `npm run db:init` para criar também as categorias iniciais e o administrador.
4. Ao executar SQL manualmente no painel, inicialize as categorias com o script `backend/src/database/init.js` usando o comando acima apontado para o banco Supabase; o schema é seguro para reaplicar. Confirme em Table Editor que `categorias` está preenchida e `produtos` vazia.
5. Se usar a URI Supabase no backend, mantenha SSL habilitado. A aplicação habilita SSL para hosts Supabase. Substitua os campos de usuário, senha, host, porta e banco com os valores do painel; não cole a string em arquivos versionados.

## Variáveis de ambiente

Backend (`backend/.env` local ou Environment do Render):

| Variável | Uso |
|---|---|
| `DATABASE_URL` | URI PostgreSQL do Supabase ou servidor local. Segredo exclusivo do backend. |
| `PORT` | Porta HTTP; o Render fornece automaticamente. Local pode usar `3001`. |
| `FRONTEND_ORIGINS` | Origens permitidas separadas por vírgula, sem barra no final. Ex.: `http://localhost:5173,https://seu-site.vercel.app`. |
| `JWT_SECRET` | Segredo aleatório longo para assinar sessões. |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Credenciais temporárias do bootstrap inicial do administrador. Remova depois da criação. |

Frontend (`frontend/.env` local ou Environment Variables da Vercel):

| Variável | Uso |
|---|---|
| `VITE_API_URL` | URL HTTPS da API Render terminando em `/api`, como `https://livraria-api.onrender.com/api`. Local: `http://localhost:3001/api`. O exemplo está em `frontend/.env.example`. |

O navegador recebe somente `VITE_API_URL`. Nunca configure `DATABASE_URL`, senha do banco ou chave Supabase no projeto Vercel. `.env`, `.env.local` e demais arquivos de ambiente estão ignorados pelo Git; somente `.env.example` deve ser versionado.

## Publicar API no Render

1. Envie o código ao GitHub sem arquivos `.env`.
2. No Render escolha **New > Web Service**, conecte o repositório e defina **Root Directory** como `backend`.
3. Use runtime Node, **Build Command** `npm install` e **Start Command** `npm start`.
4. No painel Environment adicione `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_ORIGINS`, `ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD`. Use a connection string PostgreSQL do Supabase, com os requisitos de SSL do Supabase. Não use anon/service_role no lugar dela. O `PORT` é fornecido pelo Render.
5. Antes do primeiro uso, inicialize o banco uma vez com as mesmas variáveis: localmente, configure temporariamente a `DATABASE_URL` do Supabase e as variáveis do bootstrap em `backend/.env`, instale as dependências de backend (`npm install` dentro de `backend`) e rode `npm run db:init`; ou use um job/shell Node com o mesmo código e as mesmas variáveis. Não deixe segredos no repositório. Este comando também cria o primeiro administrador.
6. Copie o domínio HTTPS do serviço, por exemplo `https://livraria-api.onrender.com`. Confirme `https://livraria-api.onrender.com/api/health`, que deve retornar `status: ok` e `database: connected`.
7. Planos gratuitos podem suspender serviços inativos, limitar recursos/conexões ou exigir reativação; a primeira chamada após suspensão pode demorar.

## Publicar frontend na Vercel

1. Importe o mesmo repositório na Vercel e defina **Root Directory** como `frontend`.
2. Framework preset: Vite; build command `npm run build`; output directory `dist`.
3. Adicione `VITE_API_URL=https://SEU-SERVICO.onrender.com/api` nas variáveis de ambiente de Preview e Production, substituindo pela URL real da API. Faça o deploy/redeploy após alterar a variável.
4. Copie o domínio exato atribuído pela Vercel e configure no Render `FRONTEND_ORIGINS=https://seu-projeto.vercel.app`. Se usar domínio próprio, inclua também a origem `https://seudominio.com`. Para desenvolvimento local, inclua `http://localhost:5173`. Separe origens por vírgula. A API rejeita origens não autorizadas.

## Teste de ponta a ponta

1. Abra `/api/health` e confirme API e banco conectados.
2. Entre com o administrador definido privadamente em `ADMIN_EMAIL`/`ADMIN_PASSWORD` durante a inicialização.
3. Cadastre uma categoria e um livro com estoque. Confirme que aparecem no catálogo e nos indicadores do painel.
4. Registre uma entrada e uma saída; confira a posição e o histórico. Tente retirar mais unidades que o disponível: a API deve rejeitar e preservar o saldo.
5. Cadastre uma conta cliente pelo botão Entrar > Criar conta. O cliente consegue navegar e pesquisar o catálogo, mas não vê o painel nem pode chamar as rotas administrativas.
6. Saia, atualize a página e entre novamente para verificar sessão e navegação.

## Rotas principais

- Autenticação: `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/logout`, `GET /api/auth/me`.
- Catálogo: `GET /api/products`, `GET /api/products/:id`, `GET /api/categories`.
- Administração: `POST/PUT/DELETE /api/products`, `POST/PUT/DELETE /api/categories`, `GET /api/stock`, `POST /api/stock/movement`, `GET /api/stock/movements`, `GET /api/dashboard`.
- Monitoramento: `GET /api/health`.

## Organização

`frontend/` contém aplicação Vite/React; `backend/` contém API Express, middleware de autorização e banco; `backend/src/database/schema.sql` é a estrutura PostgreSQL; `backend/src/database/init.js` inicializa tabelas, gêneros e bootstrap opcional do administrador.


## Organização das sprints

- **Planejamento:** definir um objetivo claro para a sprint e selecionar tarefas compatíveis com o tempo e a disponibilidade do time.
- **Acompanhamento:** manter os cartões atualizados e registrar impedimentos enquanto o trabalho acontece.
- **Revisão:** demonstrar o que foi concluído e conferir os resultados com os critérios de cada cartão.
- **Retrospectiva:** registrar o que funcionou, o que pode melhorar e ações para a próxima sprint.
## Pedidos pelo WhatsApp

No carrinho, **Continuar pelo WhatsApp** monta uma mensagem com saudação conforme o horário, nome dos livros, quantidade, preço unitário, subtotal e total. O navegador abre o WhatsApp com o texto preenchido para revisão e envio. Para direcionar ao número da livraria, defina `VITE_WHATSAPP_NUMBER` em `frontend/.env` com código do país e DDD, somente números (por exemplo, `5511999999999`), e reinicie o servidor. Sem número configurado, o WhatsApp permite escolher o contato. O envio automático pela API oficial poderá ser conectado depois, com as credenciais comerciais da livraria.


