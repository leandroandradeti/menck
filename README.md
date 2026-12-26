# MENCK — Hot Roll & Pastelaria

Aplicação Next.js/React para o catálogo público e o painel administrativo da MENCK. A arquitetura usa TypeScript, serviços pequenos e arquivos JSON versionados, sem ORM ou banco SQL.

## Arquitetura

- `src/app` contém páginas React e a API Next.js.
- `src/services` concentra regras de catálogo, configurações, autenticação e pedidos.
- `src/repositories/json.repository.ts` centraliza leitura e escrita JSON.
- `src/data` contém o catálogo, as configurações e os pedidos.
- `public` mantém o CSS, os scripts atuais e os assets da interface.

Fluxo principal:

```text
Navegador -> React/Next.js -> Serviços -> JSON
```

## Comandos

```powershell
npm install
npm run dev
npm run typecheck
npm test
npm run build
npm start
```

## Persistência

- `catalog.json` e `settings.json` são dados versionados para leitura.
- `orders.json` é mutável somente em desenvolvimento local. O usuário administrador é definido exclusivamente pelas variáveis de ambiente.
- Escritas locais usam arquivos temporários e renomeação atomicamente.
- A Vercel bloqueia escritas no filesystem com erro `503` e orienta o uso de armazenamento externo aprovado.
- Não use `localStorage` como persistência compartilhada entre usuários.

Funcionalidades somente de leitura na Vercel: catálogo público e configurações versionadas. Checkout, gestão de pedidos, cadastro de produtos/categorias e configurações administrativas exigem armazenamento externo permanente.

O sistema oferece os temas Colorido (padrão), Claro e Escuro. A preferência é salva no navegador e compartilhada entre a loja e o painel administrativo.

## Variáveis de ambiente

| Variável | Uso |
|---|---|
| `SESSION_SECRET` | Assinatura do cookie administrativo. Obrigatória em produção, mínimo 32 caracteres. |
| `ADMIN_INITIAL_USERNAME` | Usuário único do painel administrativo. |
| `ADMIN_INITIAL_PASSWORD` | Senha única do painel administrativo. |
| `ADMIN_INITIAL_NAME` | Nome exibido para o usuário administrador. |
| `PORT` | Porta local opcional; padrão do Next.js. |

Copie `.env.example` para `.env.local` e não versiona `.env.local`. Os valores de exemplo são `admin` / `admin`; altere-os se o servidor estiver acessível por outras pessoas na rede.

## Deploy na Vercel

1. Importe o repositório na Vercel.
2. Configure `SESSION_SECRET`, `ADMIN_INITIAL_USERNAME` e `ADMIN_INITIAL_PASSWORD`.
3. Use o build `npm run build` e o output padrão do Next.js.
4. Antes de habilitar operações administrativas ou checkout em produção, aprova e integra um armazenamento externo permanente.

A aplicação pode ser publicada em modo somente leitura sem banco SQL. Não há configuração de `DATABASE_URL` nem Prisma.
