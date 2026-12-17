# Banco de dados

## Tecnologia e fonte do schema

O sistema usa SQLite local e Prisma ORM. O schema executável está em [`prisma/schema.prisma`](../prisma/schema.prisma); a URL do banco é definida por `DATABASE_URL`. Os nomes físicos das tabelas incluem `usuarios`, `pedidos`, `pedido_itens` e `pedido_historico`.

## Modelos principais

| Domínio | Modelo | Dados principais |
|---|---|---|
| Acesso | `User` | Nome, username único, hash da senha, permissão, primeiro acesso e ativo |
| Catálogo | `Category`, `Product` | Categorias e produtos, estado e preços |
| Imagens e opções | `ProductImage`, `ProductOption`, `ProductAddon`, `OptionGroup`, `OptionGroupItem` | Imagens, variações, adicionais e grupos de seleção |
| Configuração | `Setting` | Preferências chave/valor, incluindo WhatsApp e padrão do cardápio |
| Pedido | `Order`, `OrderItem` | Dados do cliente, estado e snapshots de itens/preços |
| Histórico | `OrderHistory` | Alterações de estado, motivo, data e usuário opcional |

Os itens guardam snapshots comerciais para preservar os dados do pedido caso o produto seja alterado ou removido. Valores do pedido e do checkout são calculados em centavos inteiros.

## Integridade e relacionamentos

- Username, tipo de permissão, slug da categoria, código externo do produto, chave da configuração, código e token de checkout têm restrições únicas.
- Pedido e histórico são relacionados; atualizações de estado e registro do evento ocorrem na mesma transação.
- A exclusão de produto preserva o snapshot do item e permite `productId` nulo.
- Não há modelos separados de cliente, pagamento online ou estoque identificados.

## Atualização do banco

Os arquivos SQL versionados estão em `prisma/migrations/`; o seed está em `prisma/seed.ts`. Os scripts do projeto usam `prisma db push`, seed e normalização; não há fluxo `prisma migrate deploy` configurado nem tabela `_prisma_migrations` no banco observado.

Antes de executar `npm run db:push`, `npm run db:seed` ou `npm run db:normalize` em dados existentes:

1. Faça e verifique um backup do arquivo SQLite e dos uploads.
2. Revise as mudanças de schema/dados e os efeitos do comando.
3. Teste em uma cópia descartável antes de qualquer implantação.
4. Confirme integridade referencial depois da operação.

O seed atualiza dados existentes de catálogo e pode substituir opções/adicionais. Não o trate como operação somente de leitura.

Para comandos e evidências da auditoria, consulte a seção de banco de dados do [README principal](../README.md#21-banco-de-dados).
