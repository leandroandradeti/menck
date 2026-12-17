# API

Os endpoints são servidos pelo Express em `src/app.ts`. O frontend usa JSON e sessão cookie na mesma origem.

## Endpoints públicos e autenticação

| Método | Rota | Uso |
|---|---|---|
| `GET` | `/api/catalog` | Lista produtos de categorias ativas com estado de disponibilidade, WhatsApp e `defaultMenuView` |
| `POST` | `/api/orders` | Valida e registra pedido antes da navegação para WhatsApp |
| `POST` | `/api/auth/login` | Autentica com username/senha; sujeito a rate limit |
| `POST` | `/api/auth/logout` | Encerra sessão |
| `GET` | `/api/auth/me` | Consulta usuário e estado de primeiro acesso |
| `POST` | `/api/auth/activity` | Renova atividade da sessão autenticada |
| `POST` | `/api/auth/first-access` | Conclui a configuração obrigatória inicial |
| `PUT` | `/api/auth/account` | Altera username/nome e, opcionalmente, senha |

## Endpoints administrativos

Todas as rotas abaixo exigem sessão de conta ativa com permissão `admin`; durante primeiro acesso, as APIs administrativas são recusadas.

| Método | Rota | Uso |
|---|---|---|
| `GET` | `/api/admin/orders` | Lista pedidos; filtros `search`, `status`, `from`, `to`, `closed` |
| `PATCH` | `/api/admin/orders/:id/status` | Atualiza estado e registra motivo/histórico |
| `GET` | `/api/admin/reports` | Indicadores; parâmetros opcionais `from` e `to` |
| `GET`, `POST` | `/api/admin/categories` | Lista e cria categorias |
| `PUT`, `DELETE` | `/api/admin/categories/:id` | Atualiza ou remove categoria |
| `GET`, `POST` | `/api/admin/products` | Lista e cria produtos |
| `PUT`, `DELETE` | `/api/admin/products/:id` | Atualiza ou remove produto |
| `PUT` | `/api/admin/products/:id/options` | Substitui opções do produto |
| `POST` | `/api/admin/products/:id/images` | Envia imagem multipart no campo `image` |
| `DELETE` | `/api/admin/images/:id` | Remove imagem |
| `GET`, `PUT` | `/api/admin/settings` | Consulta ou atualiza WhatsApp e modo padrão (`list`/`cards`) |
| `GET` | `/api/admin/export` | Exporta dados de catálogo e settings em JSON |
| `POST` | `/api/admin/import` | Importa categorias, produtos e opções suportados |

Import/export não é backup completo: o import não restaura imagens, adicionais, settings, pedidos, usuários ou histórico. Faça backup do SQLite e dos uploads separadamente.

As rotas HTML `/admin/*` servem o shell; autorização dos dados ocorre nas APIs, não por ocultação da página. Consulte o [README principal](../README.md#20-rotas-e-endpoints-internos) para parâmetros, erros e inventário detalhado.
