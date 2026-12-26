# Arquitetura

A aplicação usa Next.js App Router, React e TypeScript. O frontend atual permanece em HTML/CSS/JavaScript dentro de `public`, encapsulado por páginas React para preservar identidade e comportamento.

## Camadas

```text
Navegador
  -> páginas React / scripts públicos
  -> API Next.js
  -> serviços TypeScript
  -> repositório JSON
  -> arquivos em src/data
```

- `src/app/page.tsx` e `src/app/admin/[[...section]]/page.tsx` montam as páginas existentes.
- `src/app/api/[...path]/route.ts` mantém os contratos HTTP usados pelo frontend.
- `src/services` aplica validações e regras de catálogo, autenticação, pedidos e relatórios.
- `src/repositories/json.repository.ts` centraliza leituras e escritas.
- `src/data` contém os JSON versionados.

## Dados

| Arquivo | Uso | Vercel |
|---|---|---|
| `catalog.json` | Categorias e produtos | Leitura do bundle |
| `settings.json` | WhatsApp e modo do cardápio | Leitura do bundle |
| `orders.json` | Pedidos e histórico | Somente gravação local |

Os arquivos JSON são carregados pelo bundle na Vercel. Escritas são bloqueadas por `process.env.VERCEL`, porque o filesystem serverless não é persistente.
O único administrador é validado diretamente por `ADMIN_INITIAL_USERNAME` e `ADMIN_INITIAL_PASSWORD`; a conta não é gravada em JSON nem exige configuração no primeiro acesso.

## Sessão

A sessão administrativa usa um cookie HTTP-only assinado com HMAC. Não há store de sessão externo nem estado em memória compartilhado.

## Limites

- O catálogo e as configurações versionadas continuam disponíveis na Vercel.
- Checkout, pedidos e administração exigem armazenamento externo permanente.
- O armazenamento externo não foi integrado porque a solicitação exige aprovação prévia.
