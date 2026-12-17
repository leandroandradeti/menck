# Relatorio de Normalizacao MENCK

## Backup

- Banco anterior: `data/backups/menck-before-normalization.db`
- Backup anterior à implementação de contas e pedidos: `data/backups/menck-before-orders-auth-20261216.db`
- Imagens originais preservadas em `uploads/references/1.png` ate `uploads/references/8.png`

## Anexos analisados

| Arquivo | Conteudo confirmado |
|---|---|
| 1.png | Cardapio de Hot Rolls, quantidades, combinacoes e 12 variacoes/precos |
| 2.png | Cardapio completo de pasteis salgados e pasteis doces |
| 3.png | Bebidas, Hot Rolls e algumas combinacoes |
| 4.png | Hot Rolls mistos e variacoes |
| 5.png | Referencia visual de pastel dourado |
| 6.png | Captura do cardapio de pasteis |
| 7.png | Captura do cardapio com continuacao dos pasteis |
| 8.png | Captura do cardapio com salgados e imagens individuais |

## Catalogo

- Produtos antes da normalizacao: 47
- Produtos depois da normalizacao: 47
- Categorias: 5
- Produtos novos: nenhum
- Produtos duplicados removidos: nenhum
- Produtos sem categoria: nenhum
- O HTML original e os dados anexados confirmam 47 itens, nao 44.

## Imagens

- PNGs originais analisados: 8
- Copias WebP de referencia: 8
- Derivados processados: 15
- O painel conserva o original em `uploads/references/`.
- Associacoes confirmadas: pasteis, bebidas, hot rolls, croquete, bolinhos, risoles, coxinha e salgado festa.
- Nenhum produto foi inventado ou excluido.

## Banco

- Prisma e SQLite foram mantidos.
- Campos normalizados adicionados para descricao, imagem e ordem de categorias.
- Produtos receberam `priceCents`, `featured`, `displayOrder` e timestamps.
- ProductImages receberam nome, caminho, texto alternativo, principalidade e ordem.
- OptionGroups e itens normalizados foram criados a partir das variantes existentes.
- Usuarios receberam estado ativo e timestamps.
- A tabela administrativa existente foi renomeada para `usuarios` preservando a conta, o hash e o username; a primeira configuração foi marcada como pendente.
- Settings recebeu chaves normalizadas.
- Criadas `pedidos`, `pedido_itens` e `pedido_historico` com índices, chaves estrangeiras e chave idempotente do checkout.
- Valores de produtos, opções, adicionais e pedidos são mantidos em centavos inteiros para cálculos.
- Migrações versionadas: `prisma/migrations/20261216232000_normalize_catalog/`, `prisma/migrations/20261216233000_accounts_orders/`, `prisma/migrations/20261216234000_order_management/`, `prisma/migrations/20261216235000_money_cents/` e `prisma/migrations/20261217001000_single_admin/`.
- Username e tipo de permissão possuem restrições únicas no SQLite, limitando a uma conta por permissão administrativa.
- Integridade referencial foi preservada pelas relacoes Prisma.
- Snapshot após migração: 1 conta administrativa, 47 produtos, 5 categorias e os registros de pedidos existentes preservados.

## Contas, pedidos e relatórios

- Conta inicial provisionada somente quando `usuarios` está vazio; utiliza `ADMIN_INITIAL_*` e bcrypt com custo 12.
- Login força troca de nome, username e senha na primeira sessão; alterações posteriores exigem senha atual.
- Tentativas inválidas são limitadas temporariamente; sessões regeneram no login/troca de credenciais e expiram após 15 minutos sem atividade.
- O pedido é precificado no servidor e gravado como `aguardando_pagamento` antes da navegação para o WhatsApp.
- Confirmação de pagamento e transições criam histórico em transação; checkout usa token único para evitar duplicidades.
- Relatórios filtram faturamento por data de pagamento e excluem pedidos cancelados/não concretizados.
- Validado em banco descartável: provisionamento, configuração inicial, alteração da conta, proteção de rotas, rate limit, pedido idempotente, confirmação de pagamento, cancelamento e relatórios.
- Testado no navegador: catálogo público de 47 itens, login do painel e navegação administrativa.

## Pendencias

- As telas 6.png e 7.png mostram principalmente a lista completa de pasteis; as imagens individuais de cada sabor nao estao separadas.
- Nenhuma associacao visual adicional foi feita nessas capturas sem confirmacao segura.
