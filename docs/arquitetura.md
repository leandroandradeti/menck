# Arquitetura

O Menck é uma aplicação web de processo único: servidor Node.js/Express, frontend estático e SQLite local acessado pelo Prisma ORM. Loja pública e painel administrativo têm páginas e estilos separados, mas compartilham o backend e a origem HTTP.

## Componentes

| Componente | Localização | Responsabilidade |
|---|---|---|
| Loja pública | `public/index.html`, `public/app.js`, `public/styles.css` | Catálogo, sacola e checkout |
| Painel administrativo | `public/admin.html`, `public/admin.js`, `public/admin.css` | Login, pedidos, relatórios, catálogo e conta |
| Aplicação HTTP | `src/app.ts` | Middleware, rotas, validação, regras e respostas |
| Inicialização | `src/server.ts` | Provisiona a conta inicial e inicia o servidor |
| Configuração | `src/config/environment.ts` | Variáveis de ambiente e configuração do processo |
| Persistência | `src/database/prisma.ts`, `prisma/schema.prisma` | Cliente Prisma, modelos e relações |
| Testes | `tests/workflows.test.ts` | Testes de integração com SQLite descartável |

## Fluxo de uma requisição

1. O navegador obtém páginas e assets estáticos servidos pelo Express.
2. O JavaScript chama endpoints JSON na mesma origem.
3. O backend valida e autoriza a operação.
4. Prisma persiste ou consulta os dados SQLite.
5. Sessões administrativas são representadas por cookie `HttpOnly`.

O pedido é gravado pelo backend antes de o navegador abrir o link `wa.me`. O WhatsApp é uma navegação externa, não um serviço de backend ou confirmação de pagamento.

## Layout de banco

Schema, migrations e seed permanecem em `prisma/`, conforme configuração atual do Prisma. Não mover ou duplicar esses arquivos em `database/` sem revisar a configuração do CLI e os scripts npm; isso pode criar fontes de verdade divergentes.

Para tabelas e relações, consulte [Banco de dados](./banco-de-dados.md). Para detalhes completos do inventário e das rotas, consulte o [README principal](../README.md).
