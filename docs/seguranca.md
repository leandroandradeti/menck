# Segurança

## Controles observados

- Senhas armazenadas como bcrypt com custo 12.
- Validação de entrada no servidor com Zod em operações principais.
- Sessão em cookie `HttpOnly`, `SameSite=Lax`, com `Secure` em produção.
- APIs administrativas verificam sessão, status ativo e tipo de permissão.
- Limite de upload de 8 MiB e processamento de imagem com Sharp.
- Limite de corpo JSON de 10 MiB.
- `.env` está listado no `.gitignore`; valores locais não devem ser incluídos em documentação ou commits.

## Limitações relevantes

- Store de sessão e rate limit são em memória; reinicializações os limpam e instâncias distintas não compartilham estado.
- Não foi identificado token CSRF dedicado, Helmet/CSP, política CSP explícita ou testes de segurança independentes.
- Parte da interface usa `innerHTML`; revisar codificação/escape de dados não confiáveis.
- Uploads em `uploads/` são servidos publicamente; não armazenar arquivos privados.
- Não foi identificada implantação com domínio/HTTPS no checkout auditado.

## Recomendações antes de exposição pública

1. Configure domínio, HTTPS, proxy e `SESSION_SECRET` aleatório de pelo menos 32 caracteres.
2. Use armazenamento de sessão e rate limit compartilhados adequados à topologia.
3. Revise escaping do frontend, política de segurança e validação de uploads.
4. Restrinja rede, arquivos e backups; mantenha cópias protegidas e restauração testada.
5. Não envie login administrativo para clientes e nunca exponha `.env`.

Esta documentação não representa uma auditoria de penetração nem certificação. Evidências e ressalvas adicionais constam no [README principal](../README.md#22-segurança-da-aplicação).
