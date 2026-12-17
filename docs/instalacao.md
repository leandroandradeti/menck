# Instalação

## Pré-requisitos

- Node.js e npm compatíveis com as dependências do `package-lock.json`. O projeto não declara campo `engines`; não interprete a versão local auditada como mínimo oficial.
- Acesso de gravação à pasta de dados SQLite e aos diretórios de uploads.

## Preparar ambiente

Na raiz do repositório:

```powershell
npm ci
Copy-Item .env.example .env
```

Edite `.env` localmente. Configure ao menos `DATABASE_URL`. Se a base estiver vazia, configure username e senha iniciais via `ADMIN_INITIAL_USERNAME` e `ADMIN_INITIAL_PASSWORD`; a senha precisa ter ao menos 12 caracteres. Não compartilhe nem versiona `.env`.

## Inicializar e executar

```powershell
npm run db:push
npm run db:seed
npm run dev
```

`db:push` altera o schema e `db:seed` altera dados de catálogo; antes de usar um banco existente, faça backup e revise os efeitos. Não execute esses comandos em produção sem um procedimento aprovado e validado.

Abra `http://localhost:3000/` para a loja e `http://localhost:3000/admin/login` para o painel. A instalação e os comandos estão descritos com mais detalhes no [README principal](../README.md#31-instalação).

Após autenticar, a preferência Minha Loja/WhatsApp permite escolher Lista ou Cards como padrão para clientes sem preferência local. Não é necessária migration: a preferência usa a tabela `Setting` existente.
