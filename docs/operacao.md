# Operação

## Links

- Loja/catálogo: `http://localhost:3000/`
- Login administrativo: `http://localhost:3000/admin/login`
- Dashboard autenticado: `http://localhost:3000/admin/dashboard`

`localhost` só funciona no computador onde o servidor está rodando. Para compartilhar com clientes, publique a loja em domínio público com HTTPS e compartilhe somente o catálogo. O IP `192.168.0.126` foi usado anteriormente na rede local, mas precisa ser confirmado; não é acessível pela internet pública.

## Uso cotidiano

1. A cliente escolhe produtos e finaliza; o servidor grava o pedido como `aguardando_pagamento`.
2. O navegador abre WhatsApp com os dados do pedido. Isso não confirma pagamento.
3. A administradora consulta o pedido e confirma manualmente o pagamento recebido.
4. Após o pagamento, atualiza para retirada, entregue ou concluído conforme a operação.
5. Cancelamento e outros encerramentos exigem motivo e ficam no histórico.

Na loja, o cliente alterna entre Lista e Cards sem recarregar ou perder pesquisa, categoria ou sacola. A preferência é guardada nesse navegador. Em Minha Loja/WhatsApp, a administradora define o modo inicial para clientes sem preferência salva.

## Backup e alterações

Exportação JSON cobre somente parte do catálogo. Para backup completo, copie SQLite e `uploads/` com o servidor parado ou usando um procedimento consistente do SQLite; armazene a cópia fora do diretório servido e teste restauração em ambiente isolado.

Antes de alterações de schema, seed, normalização ou importação:

- faça cópia verificável do banco e uploads;
- revise os efeitos do comando;
- teste primeiro em banco descartável;
- confirme integridade e funcionamento após a operação.

## Comandos

| Ação | Comando |
|---|---|
| Desenvolvimento | `npm run dev` |
| Build | `npm run build` |
| Servidor compilado | `npm start` |
| Testes | `npm test` |
| Validar Prisma | `npx prisma validate` |

Mais detalhes de implantação e troubleshooting estão no [README principal](../README.md#34-execução-e-utilização).
