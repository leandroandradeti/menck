# Autenticação administrativa

O painel não oferece cadastro público. A conta administrativa inicial é provisionada no servidor somente quando a tabela `usuarios` não contém usuário.

## Primeiro acesso

Configure localmente `ADMIN_INITIAL_NAME`, `ADMIN_INITIAL_USERNAME` e `ADMIN_INITIAL_PASSWORD`. A senha inicial precisa ter pelo menos 12 caracteres. O servidor armazena hash bcrypt com custo 12, nunca a senha em texto puro. As variáveis servem para provisionar a conta vazia; inicializações posteriores não redefinem a conta.

No primeiro login:

1. O backend autentica a credencial e regenera a sessão.
2. A proprietária define o nome, username e senha permanentes.
3. O backend salva o hash, altera `primeiro_acesso` para falso e regenera a sessão.

Até completar o primeiro acesso, as APIs administrativas ficam bloqueadas.

## Alterações posteriores

Minha Conta permite atualizar username e senha. É necessário informar a senha atual; a nova senha é confirmada e validada pelo backend. Não foi identificada recuperação por e-mail.

## Sessões e tentativas

- Cookie de sessão `HttpOnly`, `SameSite=Lax`, rolling e prazo de 15 minutos; `Secure` em produção.
- O frontend renova atividade autenticada; logout destrói a sessão e limpa o cookie.
- Após cinco falhas de login por IP, o endereço é bloqueado temporariamente por 15 minutos.
- Sessões e contadores de login são mantidos em memória; reinicializações os perdem e múltiplas instâncias não compartilham estado.

Em produção, defina `SESSION_SECRET` aleatório com pelo menos 32 caracteres, use HTTPS e avalie store de sessão e rate limit compartilhados. Nunca exponha credenciais ou `.env` no frontend ou repositório.

Rotas e detalhes estão em [API](./api.md) e no [README principal](../README.md#23-autenticação-e-autorização).
