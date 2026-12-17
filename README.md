# MENCK — Hot Roll & Pastelaria

![TypeScript 7.0.2](https://img.shields.io/badge/TypeScript-7.0.2-3178C6?logo=typescript&logoColor=white)
![Express 5.3.0](https://img.shields.io/badge/Express-5.3.0-222222?logo=express&logoColor=white)
![Prisma 5.22.0](https://img.shields.io/badge/Prisma-5.22.0-2D3748?logo=prisma&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-database-003B57?logo=sqlite&logoColor=white)
![JavaScript](https://img.shields.io/badge/Frontend-HTML%20%2F%20CSS%20%2F%20JavaScript-F7DF1E?logo=javascript&logoColor=222222)

> Documentação funcional, técnica e operacional baseada no código, nos manifests, no schema e no banco SQLite disponíveis no checkout auditado. Revisão: **17/12/2026**. As versões abaixo são as observadas neste ambiente e não representam requisitos mínimos nem garantias para produção.

## Links de acesso

| Uso | Link |
|---|---|
| Loja e catálogo, no mesmo computador | [http://localhost:3000/](http://localhost:3000/) |
| Login administrativo, no mesmo computador | [http://localhost:3000/admin/login](http://localhost:3000/admin/login) |
| Dashboard, após autenticar | [http://localhost:3000/admin/dashboard](http://localhost:3000/admin/dashboard) |
| Catálogo na rede local, endereço usado anteriormente | [http://192.168.0.126:3000/](http://192.168.0.126:3000/) |
| Login administrativo na rede local | [http://192.168.0.126:3000/admin/login](http://192.168.0.126:3000/admin/login) |

**Link para enviar a clientes:** compartilhe somente o endereço público do catálogo, nunca o login administrativo. `localhost` funciona apenas no próprio computador. `192.168.0.126` é um endereço privado indicado em testes anteriores; confirme o IP atual do computador da loja e que a rede/firewall permitem acesso antes de compartilhar. Esse endereço só funciona para dispositivos na mesma rede local. Não foi identificado um domínio público ou uma implantação HTTPS; clientes fora da loja precisarão de um domínio público, por exemplo `https://<dominio-da-loja>/`.

## Documentação por assunto

Este README continua sendo o guia completo da aplicação. Os guias focados em `docs/` facilitam encontrar informações específicas:

| Guia | Conteúdo |
|---|---|
| [Arquitetura](./docs/arquitetura.md) | Componentes e organização do código |
| [Banco de dados](./docs/banco-de-dados.md) | Modelos, relações e fluxo de atualização |
| [Regras de negócio](./docs/regras-de-negocio.md) | Checkout, pedidos, estados e relatórios |
| [Autenticação](./docs/autenticacao.md) | Provisionamento, primeiro acesso e sessão |
| [API](./docs/api.md) | Rotas públicas e administrativas |
| [Instalação](./docs/instalacao.md) | Configuração e execução local |
| [Operação](./docs/operacao.md) | Uso cotidiano, links e manutenção |
| [Segurança](./docs/seguranca.md) | Controles existentes e limites conhecidos |
| [Histórico documental](./docs/historico/README.md) | Registro das revisões da documentação |

## Índice

- [Parte A — Apresentação](#parte-a--apresentação-do-projeto)
  - [A.1 Cabeçalho e tecnologias](#a1-cabeçalho-e-tecnologias)
  - [A.2 Resumo executivo](#a2-resumo-executivo)
  - [A.3 Preview](#a3-preview-do-sistema)
  - [A.4 Características](#a4-características-principais)
- [Parte B — Documentação funcional](#parte-b--documentação-funcional)
  - [1 Identificação](#1-identificação-do-projeto)
  - [2 Visão geral](#2-visão-geral)
  - [3 Problema atendido](#3-problema-que-o-sistema-resolve)
  - [4 Escopo e usuários](#4-escopo-e-público-alvo)
  - [5 Módulos](#5-módulos-e-funcionalidades)
  - [6 Produtos e cardápio](#6-produtos-e-cardápio)
  - [7 Sacola e checkout](#7-sacola-e-finalização-de-compras)
  - [8 Pedidos](#8-pedidos-e-operações-comerciais)
  - [9 Fluxos](#9-fluxos-operacionais)
  - [10 Regras](#10-regras-de-negócio)
  - [11 Status](#11-status-e-ciclo-de-vida-dos-pedidos)
  - [12 Permissões](#12-perfis-e-permissões)
  - [13 WhatsApp](#13-integração-com-whatsapp)
  - [14 Relatórios](#14-relatórios-e-indicadores)
- [Parte C — Documentação técnica](#parte-c--documentação-técnica)
  - [15 Arquitetura](#15-arquitetura-geral)
  - [16 Stack](#16-stack-tecnológica)
  - [17 Estrutura](#17-estrutura-de-diretórios-e-arquivos)
  - [18 Frontend](#18-frontend)
  - [19 Backend](#19-backend)
  - [20 Rotas e APIs](#20-rotas-e-endpoints-internos)
  - [21 Banco de dados](#21-banco-de-dados)
  - [22 Segurança](#22-segurança-da-aplicação)
  - [23 Autenticação](#23-autenticação-e-autorização)
  - [24 Variáveis](#24-variáveis-de-ambiente)
  - [25 Dependências](#25-dependências-e-ferramentas)
  - [26 Integrações](#26-integrações-externas)
  - [27 Logs](#27-logs-auditoria-e-monitoramento)
  - [28 Testes](#28-testes-e-qualidade)
  - [29 Decisões técnicas](#29-engenharia-e-decisões-técnicas)
- [Parte D — Operação](#parte-d--instalação-operação-e-manutenção)
  - [30 Pré-requisitos](#30-pré-requisitos)
  - [31 Instalação](#31-instalação)
  - [32 Configuração inicial](#32-configuração-inicial)
  - [33 Primeiro acesso](#33-primeiro-acesso)
  - [34 Execução](#34-execução-e-utilização)
  - [35 Comandos](#35-comandos-operacionais)
  - [36 Guia de uso](#36-guia-de-utilização)
  - [37 Implantação](#37-infraestrutura-e-implantação)
  - [38 Manutenção](#38-manutenção-e-sustentação)
  - [39 Troubleshooting](#39-troubleshooting)
  - [40 FAQ](#40-faq)
- [Parte E — Governança](#parte-e--governança-e-referências)
  - [41 Pendências](#41-pendências-e-melhorias-futuras)
  - [42 Roadmap](#42-roadmap-e-evolução)
  - [43 Versionamento](#43-versionamento)
  - [44 Changelog](#44-changelog)
  - [45 Contribuição](#45-contribuição-e-desenvolvimento-colaborativo)
  - [46 Licença](#46-licença-e-propriedade-intelectual)
  - [47 Responsáveis](#47-responsáveis-e-contatos)
  - [48 Referências](#48-documentação-complementar-e-referências)
- [Relatório da auditoria documental](#relatório-da-auditoria-documental)

# PARTE A — APRESENTAÇÃO DO PROJETO

## A.1. Cabeçalho e tecnologias

O Menck é uma aplicação web para catálogo de alimentação e gestão administrativa de pedidos. Os badges acima representam tecnologias encontradas no `package-lock.json` e no código. Não há badges de licença, cobertura, release ou estado de produção, pois esses estados não foram comprovados.

| Aspecto | Evidência observada |
|---|---|
| Linguagens | TypeScript no servidor; HTML, CSS e JavaScript no navegador |
| Servidor HTTP | Express |
| Persistência | SQLite, acessado por Prisma ORM |
| Testes | `node:test`, executado por `tsx` |
| Revisão documental | 17/12/2026 |

## A.2. Resumo executivo

O sistema oferece uma loja pública com categorias, pesquisa, produtos, opções, sacola e envio do pedido por WhatsApp. A solicitação é gravada no banco antes de o navegador abrir a conversa. O pagamento não é processado pelo WhatsApp nem confirmado automaticamente: a proprietária acompanha o pedido e registra manualmente os estados no painel.

O painel separado oferece autenticação administrativa, configuração inicial e gerenciamento da conta, dashboard com indicadores do banco, consulta e histórico de pedidos, confirmação de pagamento, encerramentos com motivo, relatórios, cadastro de produtos/categorias, configuração do número de WhatsApp e exportação/importação de parte do catálogo.

O ambiente auditado contém uma aplicação Express de processo único, páginas estáticas e uma base SQLite local. Não foi identificada uma implantação pública ou um domínio de produção.

## A.3. Preview do sistema

Não foram encontradas capturas de tela da aplicação em uso no repositório. Portanto, nenhuma imagem abaixo é apresentada como screenshot do sistema.

Os arquivos `1.png` a `8.png` na raiz e as cópias em `uploads/references/` são referências de produtos/cardápio descritas em [MIGRATION_REPORT.md](./MIGRATION_REPORT.md), não capturas do dashboard nem da loja em execução:

| Referência | Arquivo |
|---|---|
| 1 | [1.png](./1.png) |
| 2 | [2.png](./2.png) |
| 3 | [3.png](./3.png) |
| 4 | [4.png](./4.png) |
| 5 | [5.png](./5.png) |
| 6 | [6.png](./6.png) |
| 7 | [7.png](./7.png) |
| 8 | [8.png](./8.png) |

## A.4. Características principais

- **Experiência do cliente:** catálogo público, categorias, busca, diálogo de produto, opções e sacola persistida no navegador.
- **Catálogo:** produtos vinculados a categorias ativas; produtos desativados aparecem indisponíveis e não podem ser adicionados.
- **Pedidos:** gravação antes do redirecionamento ao WhatsApp, itens com valores calculados no servidor, código e token de checkout idempotente.
- **WhatsApp:** composição de mensagem e abertura de `wa.me`; não é integração automatizada com a API oficial.
- **Administração:** conta única de administração provisionada inicialmente pelo ambiente; sessão protegida e APIs administrativas com middleware.
- **Operação:** filtros, histórico de alterações, confirmação manual de pagamento, cancelamento e outros encerramentos com justificativa.
- **Relatórios:** pedidos por estado, vendas pagas, média por pedido pago, vendas por dia, motivos e produtos de pedidos pagos.
- **Dados:** SQLite e Prisma; valores monetários dos pedidos e do catálogo também são mantidos em centavos inteiros.
- **Segurança:** bcrypt, validação de payloads no servidor, limites de tentativas por IP e cookie de sessão `HttpOnly`.
- **Responsividade:** layouts separados para loja e painel, incluindo navegação administrativa móvel.

# PARTE B — DOCUMENTAÇÃO FUNCIONAL

## 1. Identificação do projeto

| Item | Informação |
|---|---|
| Nome | Menck Hot Roll & Pastelaria |
| Categoria | Aplicação web de catálogo e gestão de pedidos |
| Público-alvo | Clientes e proprietária/administradora |
| Responsável pelo produto | Não identificado no código ou documentação auditada |
| Repositório declarado no manifest | `leandroandradeti/menck`; titularidade/contato não verificados independentemente |
| Versão do manifest npm | `1.0.0` (metadado do pacote; release formal não identificada) |
| Estágio observado | Checkout de desenvolvimento; não foi confirmada implantação de produção |
| Data da documentação | 17/12/2026 |

## 2. Visão geral

1. O visitante abre `/` e consulta o catálogo público carregado por `GET /api/catalog`.
2. O navegador filtra produtos, mantém os itens da sacola em `localStorage` e apresenta o total estimado.
3. Na finalização, o navegador envia os identificadores dos produtos/opções, quantidades e dados do cliente para `POST /api/orders`.
4. O servidor valida disponibilidade e opções, calcula os preços com os valores cadastrados no banco e persiste o pedido e o evento inicial do histórico.
5. Após receber sucesso, o navegador monta a mensagem e abre o WhatsApp.
6. A proprietária acessa `/admin/login`. Após autenticar, a sessão permite abrir o painel em `/admin/dashboard`.
7. O painel consome APIs protegidas para pedidos, catálogo, configurações e relatórios.

O HTML do painel é servido como arquivo estático; o JavaScript verifica a sessão e envia visitantes sem autenticação à tela de login. Os dados e as operações administrativas são protegidos no backend, não somente pela navegação do navegador.

## 3. Problema que o sistema resolve

O sistema reúne apresentação do cardápio, composição de pedidos, encaminhamento de solicitações ao WhatsApp e controle administrativo de pedidos, pagamentos confirmados, encerramentos e indicadores. O repositório não contém métricas que comprovem ganhos financeiros ou redução de tempo operacional; tais resultados não são afirmados nesta documentação.

## 4. Escopo e público-alvo

| Perfil | Acesso identificado |
|---|---|
| Cliente | Navega no catálogo sem login, monta a sacola e envia uma solicitação de pedido. Não existe conta de cliente identificada. |
| Proprietária/administradora | Uma conta com permissão `admin`; gerencia pedidos e catálogo, confirma pagamentos, consulta relatórios, configura o WhatsApp e altera as próprias credenciais. |
| Outros administradores | Não há cadastro público, convite ou gestão de múltiplas contas no frontend. A autorização do backend exige `permissionType === "admin"`. |

O WhatsApp depende do navegador/dispositivo do cliente e de uma aplicação ou sessão WhatsApp disponível. Não foram encontrados gateway de pagamento, API oficial do WhatsApp Business, entrega integrada, e-mail ou autenticação de clientes.

## 5. Módulos e funcionalidades

Estados usados nesta tabela: **implementada**, **parcial** (há estrutura, mas a interface/fluxo não cobre tudo), **não identificada** ou **pendente de implantação/validação**.

| Módulo | Finalidade | Operações identificadas | Situação |
|---|---|---|---|
| Loja pública | Apresentação comercial | Home, navegação e acesso sem login | Implementada |
| Cardápio | Consulta do catálogo | Categorias, busca, lista/cards e estado de disponibilidade | Implementada |
| Produtos | Administração do catálogo | Criar, editar, excluir e enviar imagem | Implementada; gestão de grupos/adicionais limitada |
| Categorias | Organização do catálogo | Listar, criar e excluir na interface; APIs também possuem atualização | Parcial |
| Sacola | Composição do pedido | Adicionar, remover, alterar quantidade e recalcular | Implementada no navegador |
| Checkout | Receber solicitação | Nome, telefone, observação e persistência no servidor | Implementada |
| WhatsApp | Contato com cliente | Link `wa.me` com texto montado após gravação | Implementada via link; envio depende do cliente |
| Login administrativo | Controle de acesso | Login, logout, setup inicial e limitação de tentativas | Implementada |
| Minha Conta | Credenciais administrativas | Alterar nome, username e senha com senha atual | Implementada |
| Pedidos | Acompanhamento comercial | Busca, filtros, consulta, atualização de estado e histórico | Implementada |
| Dashboard | Visão de operação | Indicadores e gráficos derivados de pedidos reais | Implementada |
| Relatórios | Análise comercial | Período, vendas pagas, estados, motivos e produtos vendidos | Implementada |
| Configurações | Preferências da loja | Número de WhatsApp e modo padrão do cardápio (lista/cards) | Parcial; outros dados/horários não foram encontrados |
| Backup/exportação | Cópia lógica de parte dos dados | Exportação inclui categorias, produtos, imagens, opções, adicionais e settings; importação aceita categorias/produtos/opções | Parcial; importação não restaura imagens, adicionais, settings, pedidos, usuários ou histórico |
| Estoque | Controle de inventário | Não identificado | Não identificado |
| Pagamentos | Processamento financeiro | Confirmação manual; nenhum provedor ou tabela de pagamento | Parcial; gateway não identificado |

## 6. Produtos e cardápio

O catálogo reside no SQLite e é consultado pelo Prisma. A auditoria do banco local encontrou **47 produtos e 5 categorias** no snapshot observado; esse número pode mudar conforme a administração. A origem histórica do catálogo é `menck_hot_roll_pastelaria.html`, lida por `prisma/seed.ts`.

Os produtos têm código interno (`externalId`), nome, descrição, preço legado decimal, preço em centavos, unidade, tipo, badge, disponibilidade, ordenação e categoria. Relações adicionais guardam imagens, opções, adicionais e grupos de opções. A API pública retorna produtos de categorias ativas, incluindo os inativos com `active=false`; estes são identificados como indisponíveis e não podem ser adicionados à sacola. Categorias inativas continuam ocultas.

O frontend apresenta as opções simples (`ProductOption`) e o preço correspondente. Embora existam `ProductAddon`, `OptionGroup` e `OptionGroupItem` no schema e na normalização, o checkout observado envia `productId`, `optionId` e quantidade; não foi identificado suporte completo a adicionais/grupos no checkout ou na interface administrativa.

As imagens podem ser servidas de `uploads/` ou de URLs gravadas no catálogo. O seed original define referências externas de fallback; a disponibilidade de imagens remotas depende da rede e do conteúdo efetivamente armazenado.

O cliente pode alternar entre a apresentação tradicional em lista e o catálogo digital em cards. Ambas usam os mesmos produtos, categorias, busca, opções e sacola; a preferência de visualização fica no navegador. Minha Loja/WhatsApp no painel define o modo inicial para navegadores sem preferência salva. O endpoint público continua retornando somente produtos e categorias ativos; produtos inativos não são expostos como itens indisponíveis.

## 7. Sacola e finalização de compras

Fluxo do navegador:

1. O cliente escolhe um produto e, quando aplicável, uma opção.
2. A quantidade pode ser ajustada no detalhe; a sacola permite incrementar ou decrementar itens.
3. O estado da sacola é salvo em `localStorage` sob a chave `menck_cart`.
4. A interface calcula e exibe uma estimativa com os preços recebidos do catálogo.
5. Na finalização, exige nome e telefone; observações são opcionais.
6. O navegador envia um UUID `checkoutToken`, itens e dados do cliente ao servidor.
7. O servidor recalcula o total com `priceCents` do banco, cria pedido e histórico numa transação e devolve código/total.
8. Somente após o sucesso, o navegador abre `https://wa.me/<numero>?text=...`.

As quantidades aceitas pela API são de 1 a 99 por item e de 1 a 50 linhas de item por pedido. Valores informados pelo navegador não são usados para calcular o valor persistido. Se um produto estiver inativo, uma categoria estiver inativa ou uma opção necessária estiver ausente/inválida, a API rejeita a solicitação.

Lista e Cards são apresentações do mesmo catálogo; alternar entre elas mantém categoria, pesquisa, opção selecionada e sacola. A preferência de apresentação do navegador é independente do conteúdo comercial.

## 8. Pedidos e operações comerciais

Cada pedido contém código único, token de checkout único, nome e telefone informados pelo cliente, observação, estado, total em centavos, datas de criação/atualização, data de pagamento opcional, data de conclusão opcional e motivo de encerramento. Os itens guardam nome do produto, rótulo da opção, quantidade, preço unitário e total da linha; o relacionamento com o produto é opcional para preservar o snapshot se o produto for removido.

O pedido e seu evento inicial são criados antes de abrir o WhatsApp. Um token repetido retorna o pedido existente para evitar criação duplicada. A abertura do WhatsApp, por si só, não prova entrega da mensagem, aceite do pedido ou pagamento.

A administradora consulta pedidos por código, nome ou telefone e pode filtrar por estado e datas. A listagem busca até 500 pedidos, do mais recente para o mais antigo. As alterações de estado e o histórico correspondente são gravados numa transação. Não há tabela separada de clientes ou pagamentos.

## 9. Fluxos operacionais

### Fluxo do cliente

```mermaid
flowchart TD
    A[Abre a loja pública] --> B[Consulta categorias e produtos]
    B --> C[Escolhe produto e opção]
    C --> D[Adiciona à sacola]
    D --> E[Informa nome, telefone e observação]
    E --> F[POST /api/orders]
    F --> G{Servidor valida e grava?}
    G -- Não --> H[Exibe erro e mantém a sacola]
    G -- Sim --> I[Servidor retorna código e total]
    I --> J[Browser abre wa.me com a mensagem]
```

### Fluxo de composição e preço

```mermaid
flowchart LR
    A[Produto ativo] --> B[Opção selecionada quando necessária]
    B --> C[Quantidade entre 1 e 99]
    C --> D[Item enviado com identificadores]
    D --> E[Servidor consulta preços no SQLite]
    E --> F[Calcula total em centavos]
    F --> G[Grava pedido e itens]
```

### Fluxo de autenticação administrativa

```mermaid
flowchart TD
    A[Abre /admin/login] --> B[POST /api/auth/login]
    B --> C{Usuário admin ativo e bcrypt válido?}
    C -- Não --> D[401 ou bloqueio temporário 429]
    C -- Sim --> E[Regenera sessão e define userId]
    E --> F{primeiro_acesso?}
    F -- Sim --> G[Configuração obrigatória da conta]
    G --> H[Regenera sessão]
    F -- Não --> I[Redireciona para /admin/dashboard]
    H --> I
    I --> J[APIs administrativas verificam sessão e permissão]
```

### Fluxo de confirmação de pagamento

```mermaid
flowchart TD
    A[Pedido aguardando_pagamento] --> B[Administradora confirma manualmente]
    B --> C[Transação atualiza status para pago e paidAt]
    C --> D[Transação acrescenta evento ao histórico]
    D --> E[Relatórios contam o pagamento confirmado]
```

### Fluxos de cancelamento, retirada e conclusão

```mermaid
flowchart TD
    A[Pedido não terminal] --> B{Ação da administradora}
    B -->|Cancelar / não concretizado / outro| C[Exige motivo]
    C --> D[Atualiza pedido e registra histórico]
    B -->|Confirmar pagamento| E[pago]
    E -->|Aguardar retirada| F[aguardando_retirada]
    E -->|Concluir| G[concluido]
    E -->|Entregar| H[entregue]
    F -->|Concluir| G
    F -->|Marcar entregue| H
    D --> I[Estado terminal na interface]
    G --> I
    H --> I
```

Os diagramas representam somente estados e operações observados no código. A confirmação de pagamento é manual; não existe callback de provedor de pagamentos.

## 10. Regras de negócio

| ID | Regra identificada |
|---|---|
| RF001 | O catálogo público lista produtos de categorias ativas; produtos inativos são mostrados indisponíveis e não podem ser comprados. |
| RF002 | Pedido requer 1–50 itens; cada quantidade deve estar entre 1 e 99. |
| RF003 | Nome do cliente tem 2–120 caracteres; telefone, 8–30; observação, no máximo 1.000. |
| RN001 | O servidor obtém preço do produto/opção no banco; não confia em total enviado pelo navegador. |
| RN002 | O total é calculado em centavos inteiros para o pedido e seus itens. |
| RN003 | Cada checkout usa UUID único; repetição do mesmo token retorna o pedido já criado. |
| RN004 | Um pedido recém-recebido inicia em `aguardando_pagamento`. |
| RN005 | A solicitação é persistida antes de iniciar a navegação ao WhatsApp. |
| RN006 | Abrir WhatsApp não altera o estado para pago. |
| RN007 | Confirmação de `pago` só ocorre a partir de `aguardando_pagamento`; a operação define `paidAt`. |
| RN008 | `aguardando_retirada`, `concluido` e `entregue` exigem `paidAt`. |
| RN009 | Encerramentos `cancelado`, `nao_concretizado` e `outro` exigem motivo. |
| RN010 | Atualização de status e inclusão do histórico são transacionais; repetir o estado atual não cria novo histórico. |
| RP001 | Apenas conta ativa com `permissionType === "admin"` acessa APIs protegidas. |
| RP002 | Usuário em primeiro acesso não acessa `/api/admin/*` até configurar a conta. |
| RNF001 | Login limita a cinco falhas por IP e bloqueia novas tentativas por 15 minutos. |
| RNF002 | Cookie de sessão é `HttpOnly`, `SameSite=Lax`, rolling e expira após 15 minutos. |

## 11. Status e ciclo de vida dos pedidos

Os estados aceitos pela API estão definidos como strings em `src/app.ts` (não são um enum Prisma):

| Estado | Significado observado | Regra/efeito |
|---|---|---|
| `aguardando_pagamento` | Pedido recebido sem confirmação financeira | Estado inicial |
| `pago` | Pagamento confirmado manualmente | Define `paidAt`; só a partir de `aguardando_pagamento` |
| `aguardando_retirada` | Pedido pago aguardando retirada | Requer `paidAt` |
| `concluido` | Pedido encerrado como concluído | Requer `paidAt`; define `completedAt` |
| `entregue` | Pedido marcado como entregue | Requer `paidAt`; define `completedAt` |
| `cancelado` | Pedido cancelado | Exige motivo; terminal na lógica atual |
| `nao_concretizado` | Solicitação não convertida em venda | Exige motivo; terminal na lógica atual |
| `outro` | Encerramento por outro motivo | Exige motivo; terminal na lógica atual |

Na interface, pedidos em estados terminais (`concluido`, `entregue`, `cancelado`, `nao_concretizado`, `outro`) não mostram ações de mudança. A API também impede atualizar pedido já encerrado. Não foram identificados estados `em_preparacao` ou `saiu_para_entrega`; não os documente como disponíveis.

## 12. Perfis e permissões

- **Cliente:** acesso público às páginas e ao endpoint de catálogo; pode solicitar pedidos sem autenticação.
- **Admin:** uma conta provisionada com tipo `admin`. Todas as APIs em `/api/admin/*` usam `requireAuth`, que consulta o usuário e verifica `ativo` e `tipo_permissao`.
- **Primeiro acesso:** a sessão autenticada pode atualizar as credenciais iniciais por `/api/auth/first-access`; até concluir, APIs administrativas respondem 403.
- **Cadastro de conta:** não há rota pública de registro nem tela de criação de administradores.

O frontend controla a apresentação e a rota selecionada, mas a autorização efetiva ocorre no backend. O endpoint `/api/auth/me` retorna identificador, nome, username e estado de primeiro acesso, sem expor o hash da senha.

## 13. Integração com WhatsApp

O mecanismo encontrado é um link de navegação `https://wa.me/<numero>?text=<mensagem codificada>`, não a API oficial do WhatsApp Business. O texto inclui código do pedido, produtos, quantidades, opções, valores, nome, telefone, observação, total e indicação de que aguarda confirmação de pagamento.

O número vem da configuração persistida `Setting.key = "whatsappNumber"` ou do fallback `WHATSAPP_NUMBER`. A rota de configuração valida uma string com pelo menos oito caracteres; não foi identificada validação de formato internacional completa. Recomenda-se salvar o número em formato internacional, somente dígitos, e testar o link em telefone e computador.

O backend salva o pedido antes da navegação. Se a persistência falha, o navegador apresenta erro e não abre o WhatsApp. Não há confirmação de entrega da mensagem, webhook, envio automático, API oficial ou integração de pagamento.

## 14. Relatórios e indicadores

`GET /api/admin/reports` consulta `Order`, `OrderItem` e histórico de cancelamento:

| Indicador | Base e cálculo |
|---|---|
| Pedidos recebidos | Contagem dos pedidos criados no período informado |
| Contagem por status | Agrupamento por `Order.status` e criação no período |
| Pedidos pagos | Pedidos com `paidAt` no período, excluídos `cancelado` e `nao_concretizado` |
| Receita paga | Soma de `totalCents` dos pedidos pagos elegíveis |
| Média paga | Receita elegível dividida pela quantidade de pedidos pagos |
| Vendas por dia | Soma agrupada pela data de `paidAt` no fuso `America/Sao_Paulo` |
| Motivos de encerramento | Agrupamento de motivo preenchido para cancelamento, não concretizado e outro |
| Mais vendidos | Quantidade de itens vinculados a pedidos pagos elegíveis; até 10 produtos |

O backend interpreta limites de data como dias comerciais de São Paulo (offset de três horas UTC). Pedidos apenas solicitados e pedidos cancelados/não concretizados não são somados à receita. O dashboard inicial consulta o relatório sem período explícito; a tela de relatórios oferece períodos e datas personalizadas. Não existe previsão de receita nem integração financeira.

# PARTE C — DOCUMENTAÇÃO TÉCNICA

## 15. Arquitetura geral

```mermaid
flowchart LR
    Browser[Browser: HTML, CSS e JavaScript] -->|mesma origem: páginas e assets| Express[Express]
    Browser -->|JSON e sessão cookie| API[Handlers em src/app.ts]
    API --> Auth[Autenticação e validação]
    API --> Prisma[Prisma Client]
    Prisma --> SQLite[(SQLite local)]
    API --> Uploads[uploads/ estático]
    Browser -->|após pedido gravado| WhatsApp[wa.me]
    Express --> Public[public/]
```

A aplicação é um processo Node.js monolítico: Express serve arquivos estáticos e APIs JSON na mesma origem. O frontend usa HTML/CSS/JavaScript nativo, sem framework SPA identificado. Prisma acessa um arquivo SQLite local. Não foram identificados microsserviços, broker, API de pagamento, API oficial do WhatsApp, servidor frontend separado ou serviço de sessão externo.

## 16. Stack tecnológica

Versões abaixo foram lidas do lockfile, exceto Node/npm, que são versões observadas no ambiente de auditoria.

| Camada | Tecnologia | Versão observada | Finalidade |
|---|---|---:|---|
| Runtime | Node.js | `v27.0.0-alpha.0.3.0` no ambiente auditado | Executar servidor e scripts |
| Gerenciador | npm | `12.2.3` no ambiente auditado | Dependências e scripts |
| Backend | TypeScript | `7.0.2` | Tipagem e compilação de `src/` |
| HTTP | Express | `5.3.0` | Servir páginas, APIs e middleware |
| Sessão | express-session | `1.19.0` | Sessão administrativa por cookie |
| ORM | Prisma Client / Prisma CLI | `5.22.0` | Acesso ao SQLite e geração do cliente |
| Banco | SQLite | Versão do binário não identificada separadamente | Persistência local |
| Hash | bcrypt | `6.0.0` | Hash e verificação de senha |
| Validação | Zod | `4.6.7` | Validação de payloads no servidor |
| Upload/processamento | Multer / Sharp | `2.5.0` / `0.35.6` | Upload e conversão de imagem |
| Configuração | dotenv | `18.0.10` | Carregamento de `.env` |
| Dev/teste TS | tsx | `4.23.16` | Watch de desenvolvimento e testes |
| Frontend | HTML, CSS, JavaScript | Nativo | Loja e painel no navegador |

`package.json` informa `version: 1.0.0`, mas não há `engines` declarando runtime mínimo. A versão alpha de Node acima é somente a encontrada na máquina auditada; a compatibilidade suportada não está formalizada.

## 17. Estrutura de diretórios e arquivos

Árvore resumida dos arquivos relevantes encontrados; conteúdo local de banco, backups e uploads é omitido:

```text
menck/
├── docs/                         # Guias por assunto e histórico documental
│   ├── historico/README.md
│   ├── README.md
│   ├── arquitetura.md
│   ├── autenticacao.md
│   ├── api.md
│   ├── banco-de-dados.md
│   ├── instalacao.md
│   ├── operacao.md
│   ├── regras-de-negocio.md
│   └── seguranca.md
├── data/
│   ├── backups/                  # Cópias locais; não são parte do código
│   └── menck.db                  # SQLite local, ignorado pelo Git
├── prisma/
│   ├── migrations/               # Cinco scripts SQL versionados
│   ├── normalize.ts              # Normalização de catálogo/imagens/opções
│   ├── schema.prisma             # Modelo de dados e mapeamentos
│   └── seed.ts                   # Seed do catálogo e usuário inicial se ausente
├── public/
│   ├── admin.css                 # Layout do painel e login
│   ├── admin.html                # Tela de login/setup e shell administrativo
│   ├── admin.js                  # Sessão, navegação e operações admin
│   ├── app.js                    # Catálogo, sacola e checkout público
│   ├── index.html                # Loja pública
│   └── styles.css                # Estilos da loja pública
├── src/
│   ├── auth/initial-admin.ts     # Provisionamento seguro da primeira conta
│   ├── config/environment.ts     # Leitura e validação de variáveis
│   ├── database/prisma.ts        # Instância compartilhada do Prisma Client
│   ├── app.ts                    # Middleware, APIs, regras e páginas
│   └── server.ts                 # Bootstrap e início do servidor
├── tests/
│   └── workflows.test.ts         # Testes de integração com SQLite descartável
├── uploads/
│   ├── categories/               # Diretório de assets de categorias
│   ├── products/                 # Imagens de produtos
│   └── references/               # Referências de catálogo
├── 1.png ... 8.png               # Referências de produtos/cardápio
├── menck_hot_roll_pastelaria.html # Catálogo HTML legado lido pelo seed
├── .env.example                  # Modelo de configuração sem segredo de produção
├── .gitignore
├── MIGRATION_REPORT.md           # Registro de normalização anterior
├── package.json / package-lock.json
├── tsconfig.json
└── README.md
```

`dist/` é gerado pelo build e `node_modules/` pelas dependências; ambos são ignorados. `.env` é local e ignorado. O checkout também contém `.gitattributes`. Não foram encontrados diretórios `.github/workflows`, Dockerfile, Compose ou licença. Os arquivos de schema, migrations e seed permanecem em `prisma/`, que é o layout Prisma configurado pelo projeto; não foi criada uma segunda árvore `database/` para evitar duplicar fontes de verdade.

## 18. Frontend

As duas experiências são documentos independentes:

- **Público:** `public/index.html`, `public/styles.css` e `public/app.js`.
- **Administração:** `public/admin.html`, `public/admin.css` e `public/admin.js`.

O Express serve os arquivos de `public/`. A navegação administrativa usa caminhos `/admin/<seção>`, estado JavaScript e `history.pushState`; ao recarregar, o script verifica `/api/auth/me` e restaura a seção pela URL. Se não há sessão, redireciona ao login. O backend valida novamente a sessão e permissão em cada endpoint protegido.

O estado da sacola usa `localStorage`; os pedidos, contas, produtos e settings persistem no servidor. O frontend mostra estados de carregamento/erro e mensagens de formulário. O layout da loja e o do painel têm folhas de estilo separadas e regras responsivas. Não há React/Vue, roteador de framework, biblioteca de componentes, biblioteca de gráficos ou pacote de ícones identificado; ícones são SVG inline.

O cardápio oferece duas apresentações (`lista` e `cards`) sobre os mesmos dados filtrados por categoria e pesquisa. A preferência do cliente é salva em `localStorage`; `Setting.key = "defaultMenuView"` define o padrão para quem ainda não salvou preferência.

As fontes DM Sans e Manrope são solicitadas ao Google Fonts. O catálogo usa `innerHTML` para compor partes da interface; a codificação de saída deve ser mantida/revisada para dados de catálogo não confiáveis.

## 19. Backend

| Componente | Arquivo | Responsabilidade |
|---|---|---|
| Inicialização | [src/server.ts](./src/server.ts) | Provisiona usuário inicial e inicia o listener Express |
| Aplicação/API | [src/app.ts](./src/app.ts) | Sessão, middleware, rotas, validação, pedidos, relatórios e CRUD |
| Configuração | [src/config/environment.ts](./src/config/environment.ts) | Variáveis de ambiente e configuração de produção |
| Provisionamento admin | [src/auth/initial-admin.ts](./src/auth/initial-admin.ts) | Cria apenas a primeira conta ausente |
| Persistência | [src/database/prisma.ts](./src/database/prisma.ts) | Instância singleton do Prisma Client |
| Modelo de dados | [prisma/schema.prisma](./prisma/schema.prisma) | Entidades, relações, índices e nomes SQL |
| Seed | [prisma/seed.ts](./prisma/seed.ts) | Importa catálogo HTML, categorias e opções |
| Normalização | [prisma/normalize.ts](./prisma/normalize.ts) | Atualiza centavos, ordem, grupos e imagens |

Erros de validação Zod respondem 400. Exceções não tratadas são registradas via `console.error` e respondem com erro 500 genérico. Algumas rotas tratam explicitamente 401, 403, 404, 409 e 429.

## 20. Rotas e endpoints internos

### Páginas e arquivos

| Rota | Método | Finalidade | Acesso |
|---|---|---|---|
| `/` | GET | Loja pública | Público |
| `/admin`, `/admin/login` | GET | Shell de login/setup e painel | HTML público; APIs protegidas e frontend redireciona sem sessão |
| `/admin/dashboard`, `/admin/orders`, `/admin/history`, `/admin/reports`, `/admin/products`, `/admin/categories`, `/admin/settings`, `/admin/account`, `/admin/backup` | GET | Seções do painel | HTML shell; dados administrativos exigem sessão |
| `/admin/<seção desconhecida>` | GET | Não corresponde à lista permitida | 404 |
| `/styles.css`, `/admin.css`, `/*.js` e demais arquivos `public/` | GET | Assets estáticos | Público |
| `/uploads/*` | GET | Imagens armazenadas | Público |

### Catálogo e autenticação

| Rota | Método | Finalidade | Autorização |
|---|---|---|---|
| `/api/catalog` | GET | Categorias ativas, produtos com estado de disponibilidade, número de WhatsApp e `defaultMenuView` | Público |
| `/api/auth/login` | POST | Login com `username` e `password`; regeneração da sessão | Público; 401/429 em falha/bloqueio |
| `/api/auth/logout` | POST | Destrói sessão e limpa cookie | Público |
| `/api/auth/me` | GET | Usuário autenticado e estado de primeiro acesso | Admin autenticado |
| `/api/auth/activity` | POST | Renova atividade da sessão | Admin autenticado |
| `/api/auth/first-access` | POST | Define nome, username, senha e conclui primeiro acesso | Sessão inicial autenticada |
| `/api/auth/account` | PUT | Altera dados/senha após validar senha atual | Admin autenticado |

### Pedidos e relatórios

| Rota | Método | Finalidade/parâmetros principais | Autorização |
|---|---|---|---|
| `/api/orders` | POST | Registra checkout: `checkoutToken`, cliente, itens, IDs de produto/opção e quantidades | Público; valida disponibilidade e calcula preços no servidor |
| `/api/admin/orders` | GET | Lista até 500; filtros `search`, `status`, `from`, `to`, `closed` | Admin |
| `/api/admin/orders/:id/status` | PATCH | Muda estado e registra motivo/histórico | Admin |
| `/api/admin/reports` | GET | Indicadores; parâmetros opcionais `from` e `to` (`YYYY-MM-DD`) | Admin |

### Catálogo e configurações administrativas

| Rota | Método | Finalidade | Autorização |
|---|---|---|---|
| `/api/admin/categories` | GET, POST | Lista/cria categorias | Admin |
| `/api/admin/categories/:id` | PUT, DELETE | Atualiza/remove categoria | Admin |
| `/api/admin/products` | GET, POST | Lista/cria produtos | Admin |
| `/api/admin/products/:id` | PUT, DELETE | Atualiza/remove produto | Admin |
| `/api/admin/products/:id/options` | PUT | Substitui opções do produto | Admin |
| `/api/admin/products/:id/images` | POST | Upload multipart com campo `image` | Admin |
| `/api/admin/images/:id` | DELETE | Remove imagem | Admin |
| `/api/admin/settings` | GET, PUT | Consulta settings e atualiza `whatsappNumber` e `defaultMenuView` (`list`/`cards`) | Admin |
| `/api/admin/export` | GET | Exporta categorias, produtos, imagens, opções, adicionais e settings em JSON | Admin |
| `/api/admin/import` | POST | Importa/upserta categorias/produtos/opções | Admin |

Rotas desconhecidas não listadas acima não foram identificadas como API. Erros comuns: 400 para payload inválido, 401 sem sessão/credencial, 403 durante primeiro acesso, 404 para recurso/rota não encontrado, 409 para conflito de transição ou username, 429 após excesso de logins e 500 para exceção não tratada.

## 21. Banco de dados

O arquivo de schema é [prisma/schema.prisma](./prisma/schema.prisma). O SGBD observado é SQLite local; o datasource usa `DATABASE_URL`. Não foram encontradas views, triggers ou stored procedures no banco inspecionado.

### Tabelas por domínio

| Domínio | Tabela/modelo | Campos/finalidade principal |
|---|---|---|
| Acesso | `usuarios` / `User` | Nome, username, hash `senha`, tipo, primeiro acesso, ativo e timestamps |
| Catálogo | `Category` | Slug único, nome, descrição/imagem, ordem e ativo |
| Catálogo | `Product` | Código externo único, nome, descrição, preços, unidade, tipo, estado, ordem e categoria |
| Catálogo | `ProductImage` | Caminhos, nome, alt, principalidade, ordem e produto |
| Catálogo | `ProductOption` | Variações/rótulos, preço legado e centavos |
| Catálogo | `ProductAddon` | Adicionais e preço em centavos |
| Catálogo | `OptionGroup`, `OptionGroupItem` | Grupos, limites de seleção e preços adicionais em centavos |
| Configuração | `Setting` | Chave única, valor e campos de compatibilidade; inclui `whatsappNumber` e `defaultMenuView` |
| Pedidos | `pedidos` / `Order` | Código/token únicos, cliente, observação, estado, total, datas e motivo |
| Pedidos | `pedido_itens` / `OrderItem` | Snapshot de produto/opção, quantidade e valores em centavos |
| Auditoria de pedidos | `pedido_historico` / `OrderHistory` | Estado anterior/novo, descrição, motivo, data e usuário opcional |

Não foram encontradas tabelas separadas de `Cliente`, `Pagamento` ou `Estoque`. Dados do cliente são campos do pedido; confirmação de pagamento é representada por estado e `paidAt`.

### Relacionamentos e integridade

```mermaid
erDiagram
    Category ||--o{ Product : contains
    Product ||--o{ ProductImage : has
    Product ||--o{ ProductOption : offers
    Product ||--o{ ProductAddon : offers
    Product ||--o{ OptionGroup : configures
    OptionGroup ||--o{ OptionGroupItem : contains
    Order ||--o{ OrderItem : includes
    Order ||--o{ OrderHistory : records
    User o|--o{ OrderHistory : performs
    Product o|--o{ OrderItem : references
```

Constraints e índices identificados:

- Únicos: `usuarios.username`, `usuarios.tipo_permissao`, `Category.slug`, `Product.externalId`, `Setting.key`, `pedidos.orderCode` e `pedidos.checkoutToken`.
- Pedidos: índices em status/data de criação e data de criação; índice de itens por pedido; índice do histórico por pedido/data.
- Relações de exclusão: imagens/opções/adicionais/grupos pertencentes ao produto e itens do grupo têm cascata conforme schema; ao excluir produto, `OrderItem.productId` pode ficar nulo para preservar o snapshot; ao excluir usuário, histórico mantém evento com `userId` nulo.
- `checkoutToken` único suporta idempotência de criação.
- A checagem `PRAGMA foreign_key_check` no snapshot auditado não retornou violações.

`Product.price` e `ProductOption.price` ainda são campos decimais de compatibilidade; as colunas inteiras `priceCents`, `unitPriceCents` e `totalCents` são usadas nos cálculos do checkout/pedido.

### Scripts de atualização

Existem cinco SQL versionados:

1. `20261216232000_normalize_catalog`
2. `20261216233000_accounts_orders`
3. `20261216234000_order_management`
4. `20261216235000_money_cents`
5. `20261217001000_single_admin`

O manifest não define `prisma migrate deploy` nem script de migração. O fluxo operacional identificado usa `prisma db push`; o banco observado não contém tabela `_prisma_migrations`. Portanto, não presuma que esses arquivos formam um histórico já implantado pelo Prisma Migrate. Antes de aplicar SQL ou sincronizar banco existente, faça backup, revise o diff e confirme o estado do banco. Esta auditoria não alterou o banco.

## 22. Segurança da aplicação

| Controle | Evidência e limite |
|---|---|
| Senhas | bcrypt com custo 12; sem senha em texto puro no modelo |
| Validação de entrada | Zod nas rotas de login, conta, pedidos, settings e CRUD |
| SQL | Prisma ORM nas operações de aplicação; não foram encontrados SQLs interpolados nas rotas |
| Sessão | Cookie `HttpOnly`, `SameSite=Lax`, `rolling`, duração de 15 minutos; `Secure` em produção |
| Autorização | Middleware consulta usuário ativo e tipo admin em APIs administrativas |
| Tentativas de login | Cinco falhas por IP; bloqueio temporário de 15 minutos |
| Segredos | `.env` está no `.gitignore`; produção exige `SESSION_SECRET` de pelo menos 32 caracteres |
| Upload | Limite de 8 MiB e conversão por Sharp para WebP de até 1200×1200 |
| JSON | Limite de corpo Express de 10 MiB |

Limitações observadas/recomendações, sem declarar auditoria de penetração:

- `express-session` não configura store externo; o store padrão é memória do processo. Sessões não sobrevivem a restart e não são compartilhadas entre instâncias.
- O rate limit também é mantido em memória; reinício ou múltiplas instâncias não compartilham os bloqueios.
- Não foi identificado token CSRF dedicado, Helmet/CSP, política de segurança de conteúdo ou configuração explícita CORS. `SameSite=Lax` está configurado, mas não equivale a uma auditoria CSRF completa.
- `app.js` constrói parte do catálogo usando `innerHTML`; a codificação de saída não é uniforme em todos os campos. Validar/escapar nomes, descrições, categorias e opções antes de inserir dados não confiáveis no DOM.
- O upload não apresenta allowlist explícita de MIME/assinatura no handler; validar conteúdo real, extensão e limites operacionais antes de exposição pública.
- A configuração default de desenvolvimento para sessão não deve ser reutilizada em produção. Usar segredo aleatório e HTTPS com proxy corretamente configurado.
- A regra `trust proxy` confia em um proxy em produção; ajustar à topologia real.
- `uploads/` é servido publicamente; não armazenar documentos privados nesse diretório.
- Não há evidência de testes de segurança, revisão independente ou certificação.

## 23. Autenticação e autorização

1. Na inicialização, `ensureInitialAdmin()` consulta se `usuarios` contém usuário.
2. Se estiver vazio, exige username válido (3–40 caracteres alfanuméricos, ponto, `_` ou `-`) e senha inicial com no mínimo 12 caracteres; grava hash bcrypt custo 12 e `primeiro_acesso=true`.
3. O endpoint de login consulta o usuário ativo, verifica `permissionType=admin` e compara hash bcrypt. Em sucesso regenera a sessão e guarda `userId`.
4. A primeira sessão exige novo nome, username e senha; a senha é confirmada, persistida como hash e `primeiro_acesso` passa a false. A sessão é regenerada.
5. Alterações posteriores passam por `/api/auth/account`, exigem senha atual, validam a confirmação se a senha for trocada e regeneram sessão.
6. Logout destrói sessão e limpa o cookie.
7. O frontend consulta `/api/auth/me` após carregar/recarregar; as rotas administrativas do backend consultam novamente o usuário e sua permissão.

As credenciais `ADMIN_INITIAL_*` são somente para provisionamento de uma conta vazia; alterar o `.env` não redefine um usuário existente. Não há cadastro público. O endpoint `requireAuth` autoriza apenas permission type `admin`.

Observação de implantação: o cookie tem `maxAge` 15 minutos e `rolling:true`; a interface envia atividade autenticada periodicamente. A persistência de sessão é em memória, não em tabela SQLite nem store distribuído.

## 24. Variáveis de ambiente

Nomes encontrados no código, Prisma schema e `.env.example`:

| Variável | Finalidade | Obrigatória | Exemplo fictício/nota |
|---|---|---|---|
| `PORT` | Porta HTTP; default 3000 | Não | `3000` |
| `DATABASE_URL` | URL SQLite usada pelo Prisma | Sim para execução DB | `file:../data/menck.db` |
| `NODE_ENV` | Define produção, cookie `Secure` e `trust proxy` | Não; código compara com `production` | `production` |
| `SESSION_SECRET` | Assinatura de sessão | Sim em produção; mínimo 32 caracteres | `gere-um-segredo-aleatorio-longo` |
| `ADMIN_INITIAL_NAME` | Nome usado no primeiro provisionamento | Não | `Administradora da Loja` |
| `ADMIN_INITIAL_USERNAME` | Username inicial quando não há usuário | Sim para primeiro usuário | `admin-loja` |
| `ADMIN_INITIAL_PASSWORD` | Senha temporária de primeiro provisionamento | Sim para primeiro usuário; mínimo 12 caracteres | `substitua-por-senha-temporaria-forte` |
| `WHATSAPP_NUMBER` | Fallback do número para link WhatsApp/seed | Não; há fallback no código | Use número fictício em exemplos; internacional, somente dígitos |

`.env.example` contém as variáveis acima exceto `NODE_ENV`. O código lê `NODE_ENV`; o arquivo de exemplo deve ser mantido sincronizado. O valor de exemplo de `SESSION_SECRET` não satisfaz o mínimo de produção e precisa ser substituído. Nenhum valor do `.env` local é documentado aqui.

## 25. Dependências e ferramentas

Manifest: [package.json](./package.json); versões resolvidas: [package-lock.json](./package-lock.json), lockfile versão 3.

- Execução: `express`, `express-session`, `@prisma/client`, `bcrypt`, `dotenv`, `multer`, `sharp`, `zod`.
- Desenvolvimento: `typescript`, `tsx`, `prisma`, `@types/*`.
- Teste: APIs nativas `node:test` e `node:assert/strict`, executadas via `tsx`.
- TypeScript: `strict: true`, `target: ES2022`, `module: Node16`, saída `dist/`, entrada `src/**/*.ts`.
- Não há scripts identificados de lint, format, coverage, frontend bundler ou e2e browser runner no `package.json`.

## 26. Integrações externas

| Integração | Uso | Limite observado |
|---|---|---|
| WhatsApp `wa.me` | Abrir conversa com texto pré-preenchido | Link/web intent, sem API oficial nem retorno de entrega |
| Google Fonts | Carregar DM Sans e Manrope na interface | Requer conexão externa para obter as fontes; há fallbacks CSS |
| Unsplash | URLs de fallback no catálogo original/seed | Dependência de terceiro se esses caminhos forem usados; imagem local pode substituí-los |
| SQLite | Banco em arquivo local | Não é banco remoto gerenciado no código |
| Processamento de imagem | Sharp local | Não foi identificado serviço de imagens hospedado |

Não foram encontrados gateways de pagamento, integração de entrega, e-mail, SMS, analytics remoto ou API externa de catálogo.

## 27. Logs, auditoria e monitoramento

- O servidor registra uma linha de inicialização em stdout. Erros não tratados e erros de bootstrap são registrados em stderr via `console.error`.
- Seed e normalização também escrevem resultado no console.
- `pedido_historico` registra estado inicial e alterações administrativas, incluindo motivo e usuário quando disponível.
- As tentativas de login e bloqueios não formam um log persistente auditável; contadores estão na memória do processo.
- Não foi identificado logger estruturado, rotação/retention, monitoramento, tracing, endpoint de health-check, alertas ou integração de observabilidade.
- O endpoint de exportação disponibiliza dados de catálogo e configurações a um admin; tratar arquivos exportados como dados sensíveis e protegê-los.

## 28. Testes e qualidade

Teste encontrado: [tests/workflows.test.ts](./tests/workflows.test.ts), integração HTTP com servidor efêmero e SQLite descartável. O teste configura credenciais fictícias e remove o arquivo `data/menck-workflow-tests.db` ao terminar.

Cobertura funcional do teste:

- Separação de loja e shell admin; rotas admin conhecidas e rota desconhecida.
- Provisionamento inicial único, primeiro acesso e não sobrescrita do admin existente.
- Alteração de credenciais e rejeição de credenciais antigas.
- Pedido idempotente, total calculado pelo servidor e histórico de confirmação.
- Cancelamento com motivo e cálculo de relatório sem receita de pedido não pago.
- Proteção da API admin e limite de tentativas de login.

Na validação desta funcionalidade foram executados `npm test` (7 testes aprovados), `npm run build` e `node --check` nos scripts do navegador. A interface também foi exercitada no browser para alternância lista/cards, persistência de busca/categoria/sacola, opções e responsividade mobile. Não há evidência de cobertura percentual, testes unitários isolados, testes automatizados de acessibilidade ou suíte browser persistente.

## 29. Engenharia e decisões técnicas

- Uma aplicação Express serve assets e API na mesma origem; não há separação em serviços.
- O frontend usa HTML/CSS/JavaScript nativo, com arquivos distintos para loja e administração.
- Prisma centraliza as consultas do servidor; handlers de rota também concentram validação e regras de negócio em `src/app.ts`.
- Sessão e rate limit são em memória; adequado ao fluxo local observado, mas exige reavaliação para múltiplas instâncias/alta disponibilidade.
- O banco guarda campos monetários decimais antigos e valores inteiros em centavos; as regras de pedido usam centavos.
- Scripts SQL versionados coexistem com `db:push`; estratégia de migration/deploy não está formalizada.
- Seed lê um HTML legado como origem do catálogo; essa dependência deve ser considerada antes de mover/remover o arquivo.
- Import/export JSON não equivale a backup completo: pedidos, usuários e histórico não fazem parte do payload.

# PARTE D — INSTALAÇÃO, OPERAÇÃO E MANUTENÇÃO

## 30. Pré-requisitos

- Node.js e npm capazes de executar as versões instaladas de TypeScript, Prisma, Sharp e tsx. O projeto não define `engines` nem uma versão mínima oficialmente suportada.
- Acesso à rede para instalar dependências e, opcionalmente, carregar Google Fonts/abrir WhatsApp.
- Permissão de escrita no arquivo SQLite e em `data/` e `uploads/`.
- Para produção: segredo de sessão seguro, HTTPS e proxy/reverse proxy configurado; solução de sessões e rate limit persistentes recomendada.

## 31. Instalação

No PowerShell, na raiz do repositório:

```powershell
npm ci
Copy-Item .env.example .env
```

Edite `.env` localmente com a URL SQLite, segredo de sessão apropriado e credenciais temporárias para banco vazio. Não cole credenciais em documentação ou Git.

Em um banco novo:

```powershell
npm run db:push
npm run db:seed
npm run db:normalize
npm run dev
```

Confirme `http://localhost:3000/`, `http://localhost:3000/admin/login` e `GET /api/catalog`.

**Banco existente:** faça backup verificável antes de executar `db:push`, seed ou normalização. `db:push` sincroniza schema e não substitui um plano de migration testado; seed atualiza categorias/produtos e substitui opções/adicionais dos produtos encontrados. Não execute esses comandos como rotina em produção sem revisão.

## 32. Configuração inicial

1. Configure `DATABASE_URL` para um arquivo SQLite gravável.
2. Copie e ajuste `.env.example`; use `SESSION_SECRET` aleatório com pelo menos 32 caracteres em produção.
3. Configure `ADMIN_INITIAL_NAME`, `ADMIN_INITIAL_USERNAME` e `ADMIN_INITIAL_PASSWORD` somente para o primeiro usuário de uma base vazia.
4. Configure `PORT` se a porta padrão 3000 não estiver livre.
5. Configure `WHATSAPP_NUMBER` como fallback ou atualize o número em Minha Loja/WhatsApp no painel.
6. Garanta gravação em `data/` e `uploads/`; imagens em `/uploads/` são servidas publicamente.
7. Em produção, configure TLS/HTTPS, proxy, firewall, backups, store de sessão e logs fora do processo conforme infraestrutura escolhida.

Não foram identificados domínio, certificado, configuração de hospedagem, arquivo de deploy, CI/CD ou provisionamento de produção.

## 33. Primeiro acesso

Quando a base `usuarios` está vazia, `src/server.ts` chama `ensureInitialAdmin()` antes de iniciar o listener. O provisionamento lê as variáveis de ambiente, valida username/senha e grava hash bcrypt custo 12 com `primeiro_acesso=true`. O seed também pode criar o admin se não houver usuário.

Depois:

1. Acesse `/admin/login` e use as credenciais temporárias definidas localmente.
2. No primeiro acesso, defina nome, username e senha permanente.
3. A configuração atualiza o registro, marca primeiro acesso concluído e regenera a sessão.
4. Acesse o dashboard; futuras trocas de username/senha exigem a senha atual em Minha Conta.

Startup e seed não sobrescrevem usuário já existente. Não há recuperação de senha por e-mail identificada; preserve acesso ao ambiente e use um procedimento administrativo de recuperação revisado caso necessário.

## 34. Execução e utilização

- Desenvolvimento: `npm run dev` inicia `tsx watch src/server.ts`.
- Produção compilada: `npm run build` cria JavaScript em `dist/`; `npm start` executa `dist/server.js`.
- O Express serve o frontend de `public/` e uploads de `uploads/`.
- O servidor usa `PORT` ou 3000 e registra o endereço local no console.

Para testar em outros dispositivos da loja, use o IPv4 do computador servidor e permita a porta no firewall local. Para acesso externo, não use `localhost` nem endereço `192.168.x.x`; configure domínio/IP público e HTTPS. O endereço da rede local pode mudar.

## 35. Comandos operacionais

| Comando | Finalidade | Efeito/precaução |
|---|---|---|
| `npm ci` | Instala dependências conforme lockfile | Recria `node_modules/` |
| `npm run dev` | Desenvolvimento com watch | Inicia o servidor |
| `npm run build` | Compila TypeScript | Escreve `dist/` |
| `npm start` | Executa build compilado | Inicia o servidor |
| `npm test` | Testes de integração | Recria e remove `data/menck-workflow-tests.db`; não use esse nome para dados permanentes |
| `npm run db:push` | Prisma `db push` | Altera schema SQLite; revisar/backup antes |
| `npm run db:seed` | Importa/upserta catálogo e admin se ausente | Altera produtos/opções/categorias; revisar/backup antes |
| `npm run db:normalize` | Atualiza campos, imagens e option groups | Altera dados; revisar/backup antes |
| `npm run db:studio` | Abre Prisma Studio | Ferramenta administrativa; proteja o acesso |
| `npx prisma validate` | Valida schema Prisma | Apenas valida configuração/schema |
| `node --check public/app.js` | Verifica sintaxe do JS público | Não executa testes funcionais |
| `node --check public/admin.js` | Verifica sintaxe do JS administrativo | Não executa testes funcionais |

Não há comando npm `db:migrate`, `lint` ou `coverage`. Não execute comandos de sincronização/seed/import em produção sem backup, diff e aprovação explícita.

## 36. Guia de utilização

### Cliente

1. Acesse o catálogo público em `/`.
2. Use categorias ou busca e selecione produto/opção.
3. Ajuste a quantidade na sacola.
4. Informe nome e telefone; observação é opcional.
5. Finalize para registrar o pedido; depois disso o navegador abre WhatsApp.
6. Combine pagamento diretamente com a loja. O status inicial é aguardando pagamento.

### Administradora

1. Acesse `/admin/login` e autentique-se.
2. No primeiro login, configure credenciais permanentes.
3. Use Dashboard para indicadores, Pedidos para buscar/filtrar e Histórico para consultar alterações.
4. Confirme pagamento manualmente após recebê-lo; avance para retirada, entregue ou concluído conforme operação.
5. Informe motivo ao cancelar/não concretizar/encerrar como outro.
6. Produtos permite cadastro/edição/remoção e upload de imagem; Categorias lista/cria/remove pela interface.
7. Relatórios oferecem período, vendas pagas, status, motivos e produtos vendidos.
8. Loja e WhatsApp configura o número; Minha Conta altera credenciais; Backup exporta categorias, produtos, imagens, opções, adicionais e settings, mas a importação restaura apenas categorias, produtos e opções.

Não existe operação de estoque, pagamento online ou gerenciamento separado de clientes identificado.

## 37. Infraestrutura e implantação

Infraestrutura confirmada: processo Node.js, SQLite em arquivo e armazenamento local `uploads/`. O checkout tem branch `main`; não foi identificado CI/CD, Docker, script de deploy, domínio público, HTTPS, banco gerenciado ou plataforma de hospedagem.

Antes de disponibilizar publicamente:

- Configure host público e TLS; verifique proxy e `trust proxy`.
- Substitua sessão em memória por store persistente adequado e rate limit compartilhado.
- Configure backups consistentes do arquivo SQLite e dos uploads, com restauração testada.
- Defina procedimento de schema/migrations e rollback; não dependa de `db:push` sem validação.
- Restrinja acesso ao servidor/porta e proteja backups/exportações.
- Verifique logs, rotação, monitoramento e processo de reinício.

## 38. Manutenção e sustentação

- Faça cópia de segurança do SQLite e de `uploads/` antes de mudanças de schema, seed, normalização ou importação.
- Armazene backups fora do diretório público e teste a restauração em uma cópia isolada.
- JSON export/import cobre somente parte do domínio; mantenha backup do arquivo SQLite para pedidos, usuários e histórico.
- Revise dependências pelo lockfile; execute testes e build após atualizações.
- Confirme `PRAGMA foreign_key_check` após operação de banco relevante.
- Não apague produto/pedido/histórico para “limpar” dados comerciais sem aprovação e retenção definida.
- Revise periodicamente a conta inicial, `SESSION_SECRET`, configuração HTTPS e permissões de arquivos.

## 39. Troubleshooting

| Sintoma | Possível causa | Verificação | Próximo passo seguro |
|---|---|---|---|
| Cardápio não carrega | API, SQLite ou erro JavaScript | Verifique `GET /api/catalog`, console e log do servidor | Corrija o erro sem apagar catálogo |
| Login não funciona | Credencial incorreta, admin ausente/desativado ou rate limit | Verifique resposta 401/429 e estado da conta sem expor senha | Aguarde bloqueio; confira configuração/banco com backup |
| Primeiro acesso não é criado | Username/senha inicial inválidos ou usuário já existente | Confira apenas nomes de variáveis, validação e contagem da tabela | Ajuste ambiente apenas se DB vazio; não apague usuário existente |
| Painel mostra login após atualizar | Sessão expirada, cookie ou processo reiniciado | Verifique `/api/auth/me`, cookie e logs | Autentique de novo; em produção configure store persistente |
| Acesso admin retorna 401 | Ausência de sessão ou usuário sem permissão ativa | Consulte endpoint `/api/auth/me` | Faça login; não contorne middleware |
| Admin retorna 403 no primeiro login | `primeiro_acesso` ainda ativo | Verifique configuração da conta | Complete o setup inicial |
| Pedido não é registrado | Validação de item/opção ou erro de banco | Leia a mensagem exibida e logs sem copiar dados do cliente | Confirme disponibilidade e DB; não abra WhatsApp se API falhou |
| WhatsApp não abre | Número/URL, dispositivo ou ausência do app | Confirme setting e link `wa.me` com dados fictícios | Atualize número no painel e teste em dispositivo suportado |
| Relatório parece divergente | Filtros de datas usam `createdAt` para pedidos e `paidAt` para receita | Compare estados/datas sem expor dados pessoais | Verifique período e confirmações manuais |
| Imagem falha no upload | Arquivo acima de 8 MiB, processamento ou permissão | Verifique resposta, logs e espaço em `uploads/` | Use imagem suportada; não altere arquivo DB manualmente |
| Não acessa via celular | IP LAN mudou, firewall ou servidor só acessível localmente | Confirme IP atual, listener e rede local | Use IP atual e libere porta apenas na rede necessária |
| Dados após seed ficaram diferentes | Seed atualiza catálogo e opções existentes | Confira backup e relatório de alterações | Restaure cópia aprovada; não execute seed de novo às cegas |

## 40. FAQ

**Como acessar a loja?** Abra `/` no host da aplicação. Para enviar a clientes fora da rede local, primeiro publique o sistema em domínio HTTPS.

**Como acessar a administração?** Abra `/admin/login`; após autenticar, o painel abre `/admin/dashboard`. Não compartilhe esse endereço com clientes.

**Como compartilhar catálogo na rede da loja?** Use o IP LAN atual do computador servidor mais `:3000/`. O endereço anteriormente usado foi `http://192.168.0.126:3000/`; confirme se ainda é válido. Esse endereço não é acessível da internet pública.

**Como alterar username ou senha?** Painel → Minha Conta. É exigida senha atual; a nova senha tem mínimo de 12 caracteres.

**Como cadastrar produto?** Painel → Produtos → Novo produto. Categorias são gerenciadas em Categorias. Há upload de imagem no formulário do produto.

**Como acompanhar pedido?** Painel → Pedidos; busque por código, nome ou telefone e use filtros.

**Como confirmar pagamento?** Abra pedido aguardando pagamento e use a ação manual “Confirmar pagamento”. WhatsApp não altera esse estado.

**Como gerar relatório?** Painel → Relatórios, selecione datas e use “Exportar CSV”.

**Como configurar WhatsApp?** Painel → Loja e WhatsApp; informe número em formato internacional, somente dígitos.

**Como fazer backup?** Exportação JSON está disponível no painel, mas não inclui pedidos/usuários/histórico. Faça cópia segura do SQLite e de `uploads/` com procedimento apropriado.

**Como atualizar?** Atualize código/dependências, faça backup, valide mudanças de banco, execute testes/build e siga procedimento de deploy. Não existe pipeline de release automatizado identificado.

# PARTE E — GOVERNANÇA E REFERÊNCIAS

## 41. Pendências e melhorias futuras

Prioridades são recomendações técnicas desta auditoria, não compromissos de entrega.

| Prioridade | Item | Evidência/impacto |
|---|---|---|
| Alta | Sessões persistentes e rate limit compartilhado em produção | Ambos estão em memória; reinício/múltiplas instâncias perdem estado |
| Alta | Estratégia formal de migration e deploy | Scripts SQL existem, mas `db:push` é o comando do manifest e `_prisma_migrations` não foi encontrado |
| Alta | Domínio HTTPS e procedimento de publicação | Nenhum domínio/certificado/CI/CD foi identificado |
| Alta | Backups completos, protegidos e restaurados em teste | Export JSON não inclui pedidos/usuários/histórico |
| Alta | Revisar validação de conteúdo e saída HTML | Upload sem allowlist observada e templates `innerHTML` com codificação não uniforme |
| Média | Sincronizar `.env.example` com código | `NODE_ENV` é lido pelo código e não aparece no exemplo; segredo de exemplo não serve para produção |
| Média | Completar gestão de opções/adicionais | Há tabelas e API de opções, mas a interface/checkout não cobre todos os grupos/adicionais |
| Média | Edição de categorias e gestão de imagens | APIs existem parcialmente; controles da interface são limitados |
| Média | Aumentar testes para UI, acessibilidade, migração e expiração real de sessão | Suíte atual integra fluxos principais, sem cobertura percentual/browser automatizado persistente |
| Média | Formalizar logs, monitoramento e retenção | Há console e histórico de pedidos, sem logger/alertas/rotação |
| Baixa | Completar configurações de loja | Nome comercial, endereço, funcionamento e disponibilidade não aparecem persistidos/gerenciáveis |
| Baixa | Documentar política de retenção e privacidade | Pedidos contêm nome/telefone; política formal não identificada |
| Baixa | Rever exclusões do `.gitignore` em backups aninhados | `data/*.db` ignora arquivos diretamente em `data/`, mas o checkout mostra `data/` não ignorado; verificar backups aninhados antes de staging |

## 42. Roadmap e evolução

Sugestões sem prazo ou responsável atribuído:

- **Curto prazo:** validar endereço público/HTTPS, fechar estratégia de backup/migrations e revisar encoding/upload/segredos antes de disponibilização externa.
- **Médio prazo:** store de sessões/rate limit persistente, testes automatizados de interface e migração, melhorias de acessibilidade e operação de imagens/opções.
- **Longo prazo:** avaliar integrações de pagamento/entrega, estoque, cadastro de cliente, horários comerciais e configurações ampliadas somente após requisitos de negócio.

Itens acima são propostas, não funcionalidades já disponíveis nem datas de entrega.

## 43. Versionamento

O manifest usa versão `1.0.0`. No checkout auditado foi observado branch `main` e commit `e6fd657` (`basic docs`, 16/12/2026); nenhuma tag/release formal foi encontrada. O working tree contém arquivos do projeto não rastreados e README alterado, portanto o histórico Git não representa de forma completa todas as funcionalidades presentes nesse ambiente.

Recomendação: confirmar arquivos que devem ser versionados, evitar `.env`, banco/backups e uploads privados, adotar tags/release semver quando houver processo de publicação e registrar mudanças de schema.

## 44. Changelog

Não foi identificada release formal ou changelog versionado.

| Versão | Data | Alterações | Responsável |
|---|---|---|---|
| — | 17/12/2026 | Alternância Lista/Cards, indicação de indisponibilidade, preferência padrão administrativa e documentação modular; sem release formal | Não identificado |

## 45. Contribuição e desenvolvimento colaborativo

- Preserve a separação `public/` (interface), `src/` (servidor), `prisma/` (schema/scripts) e `tests/`.
- Valide entrada no backend e não considere controles do navegador autorização.
- Não adicione segredos, `.env`, DBs ou arquivos pessoais ao Git.
- Antes de mudança no schema, faça backup, atualize scripts/migration conforme estratégia aprovada, valide com banco descartável e execute `npm test`.
- Rode `npm run build`, `npx prisma validate` e `node --check` dos JS afetados.
- Use branches e revisão por pull request de acordo com o processo do repositório; política formal de branches/review não foi encontrada.
- Não há script de lint/format documentado; alinhe formatação ao código existente.

## 46. Licença e propriedade intelectual

Não foi encontrado arquivo `LICENSE` ou declaração explícita de licença no checkout auditado. Não presuma permissão de reutilização/redistribuição; confirme com o titular antes de distribuir o código ou assets.

## 47. Responsáveis e contatos

O nome comercial é MENCK — Hot Roll & Pastelaria. O manifest aponta para o repositório `leandroandradeti/menck`, mas responsável técnico/funcional e contatos autorizados para publicação não foram identificados. Nenhum telefone ou endereço pessoal é reproduzido aqui.

## 48. Documentação complementar e referências

| Arquivo/recurso | Finalidade |
|---|---|
| [README.md](./README.md) | Documentação funcional, técnica e operacional |
| [docs/README.md](./docs/README.md) | Índice dos guias modulares |
| `docs/*.md` | Guias de arquitetura, banco, regras, autenticação, API, instalação, operação e segurança |
| [docs/historico/README.md](./docs/historico/README.md) | Registro das revisões documentais |
| [MIGRATION_REPORT.md](./MIGRATION_REPORT.md) | Registro anterior da normalização de catálogo, imagens e banco |
| [package.json](./package.json) e [package-lock.json](./package-lock.json) | Manifest, scripts e versões resolvidas |
| [prisma/schema.prisma](./prisma/schema.prisma) | Schema e relações Prisma |
| `prisma/migrations/*/migration.sql` | Scripts SQL versionados de mudança de schema |
| [prisma/seed.ts](./prisma/seed.ts) | Seed do catálogo a partir do HTML legado |
| [prisma/normalize.ts](./prisma/normalize.ts) | Normalização de categorias, produtos, imagens, opções e settings |
| [tests/workflows.test.ts](./tests/workflows.test.ts) | Testes de integração dos principais fluxos |
| `.env.example` | Exemplo de configuração sem segredo de produção |
| `1.png` a `8.png` e `uploads/references/` | Referências visuais de produtos/cardápio, não screenshots da aplicação |
| `menck_hot_roll_pastelaria.html` | Fonte HTML do catálogo usada pelo seed |

Não foram encontrados diagramas externos, guia de deploy, política de privacidade, LICENSE ou capturas do sistema.

## Relatório da auditoria documental

- **Escopo consultado:** manifests/lockfile, README e relatório de migração existentes, código de servidor/autenticação, frontend, schema Prisma, seed/normalização, migrations SQL, teste automatizado, estrutura local e metadados agregados do SQLite.
- **Banco:** inspeção somente leitura; SQLite local observado com 47 produtos, 5 categorias, 1 conta administrativa e sem violações de foreign key. Nenhuma linha de cliente ou pedido é reproduzida.
- **Rotas:** inventariadas a partir das declarações Express e páginas estáticas; APIs administrativas marcadas como protegidas.
- **Tecnologias e versões:** verificadas no lockfile e no runtime local; versões de runtime são observações, não mínimos de suporte.
- **Funcionalidades:** status distinguem UI/API/schema; tabelas isoladas não foram tratadas como funcionalidade completa.
- **Segurança:** nenhum valor de `.env`, senha, telefone de cliente ou conteúdo de pedido foi incluído. O exemplo de sessão/telefone foi substituído por placeholders.
- **Limitações:** não foi possível confirmar domínio público, hospedagem, produção, HTTPS, política de privacidade, responsável autorizado, política de retenção, licença, cobertura de testes ou processo de release.
- **Banco e código:** esta etapa foi exclusivamente documental; nenhuma alteração de schema ou dado foi executada.
