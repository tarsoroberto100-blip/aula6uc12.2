# Passo a Passo do Aluno — Aula 06 (01/12/2026)

Siga as 3 etapas completas em [`guia-ctf-alunos.md`](./guia-ctf-alunos.md):

1. **CTF Forense:** Crie `analisar-log.js` em Node.js para ler [`producao.log`](./producao.log) (sem abrir no olho!) e descobrir a rota com mais erros, o `correlation_id` do timeout 504 e os vazamentos LGPD.
2. **Vazamento ao Vivo:** Suba `node materiais/api-sem-log.js` e dispare o `POST /login` (comandos em `guia-ctf-alunos.md`) para ver a senha vazando no terminal.
3. **Blindagem da API:** Refatore `api-sem-log.js` para emitir logs em JSON (`timestamp`, `level`, `correlation_id`, `route`), gerar UUID com `crypto.randomUUID()` + header `X-Correlation-Id` e mascarar `password`, `senha`, `token` e `cpf` como `"[REDACTED]"`.
