# Deploy na Vercel

## Configuração mínima

Configure estas variáveis no projeto da Vercel:

- `SESSION_SECRET`: segredo aleatório de pelo menos 32 caracteres.
- `ADMIN_INITIAL_USERNAME`: usuário único do painel administrativo.
- `ADMIN_INITIAL_PASSWORD`: senha única do painel administrativo.
- `ADMIN_INITIAL_NAME`: opcional.

A conta é validada diretamente pelas variáveis de ambiente e não exige configuração no primeiro acesso. Para trocar as credenciais, atualize as variáveis e reinicie o deployment.

Não configure `DATABASE_URL`; o projeto não usa banco SQL.

## Build

O projeto usa o framework preset Next.js. O build padrão é:

```text
npm run build
```

## Modo somente leitura

A Vercel pode publicar o catálogo e as configurações versionadas. Operações que gravam JSON retornam `503` com uma mensagem de armazenamento externo necessário.

Antes de habilitar checkout ou administração em produção, aprova e integre uma opção de armazenamento externo permanente. A aplicação não deve usar filesystem local como persistência compartilhada.

## Segurança

- Não coloque hashes de senha ou dados pessoais nos JSON carregados pelo navegador.
- Mantenha `SESSION_SECRET` fora do repositório.
- Use HTTPS e configure o domínio na Vercel.
