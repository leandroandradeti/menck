# Regras de negócio

## Catálogo e checkout

- Lista e Cards são apenas modos de apresentação; usam a mesma resposta do catálogo, filtros, preço, opções e sacola.
- A preferência do cliente é local ao navegador; `defaultMenuView` em `Setting` aplica-se quando não há preferência local.
- O catálogo público apresenta produtos de categorias ativas; produtos inativos permanecem visíveis como indisponíveis e não podem ser adicionados.
- O checkout exige entre 1 e 50 itens; cada quantidade deve estar entre 1 e 99.
- O cliente informa nome e telefone; observação é opcional.
- O navegador envia identificadores de produto/opção. O servidor consulta preços no banco e calcula o total; não confia em valores enviados pelo cliente.
- Um token UUID único torna a criação do pedido idempotente.
- O pedido é persistido antes da abertura do WhatsApp.
- Abrir WhatsApp não confirma pagamento.

## Ciclo do pedido

| Estado | Significado/regra |
|---|---|
| `aguardando_pagamento` | Estado inicial do pedido |
| `pago` | Confirmação manual; registra `paidAt` |
| `aguardando_retirada` | Pedido pago esperando retirada |
| `concluido` | Pedido pago encerrado como concluído |
| `entregue` | Pedido pago marcado como entregue |
| `cancelado` | Encerramento com motivo |
| `nao_concretizado` | Solicitação não convertida em venda; exige motivo |
| `outro` | Outro encerramento; exige motivo |

`aguardando_retirada`, `concluido` e `entregue` exigem confirmação de pagamento anterior. Estados terminais não podem ser alterados pela operação administrativa atual. A mudança do estado e o evento de histórico são persistidos transacionalmente.

## Indicadores

- Os pedidos recebidos são contados pela data de criação no período selecionado.
- A receita considera pedidos efetivamente pagos elegíveis, usando `paidAt` e totais em centavos.
- Pedidos aguardando pagamento não são receita.
- Cancelamentos e pedidos não concretizados são excluídos da receita.
- Os períodos são interpretados como dias comerciais no fuso `America/Sao_Paulo`.
- Produtos mais vendidos são calculados a partir de itens de pedidos pagos elegíveis.

As métricas não substituem reconciliação financeira; a confirmação de pagamento é manual.

Consulte [API](./api.md) para endpoints e o [README principal](../README.md#10-regras-de-negócio) para mais detalhes.
