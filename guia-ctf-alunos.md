# Guia do Squad — CTF Forense & Blindagem de API (Aula 06)

## Parte 1 — CTF Forense (`producao.log`)

Crie um script `analisar-log.js` na raiz da aula usando Node.js para ler `materiais/producao.log` (500 linhas JSON) e descobrir:

1. **Qual rota teve mais erros (`level === "ERROR"`)?**
2. **Qual `correlation_id` sofreu erro `504` (Timeout) e em quais linhas?**
3. **Em quais linhas houve vazamento de dados sensíveis (LGPD: senha, CPF ou token)?**

> **Dica de partida no Node.js:**
> ```javascript
> const fs = require('node:fs');
> const logs = fs.readFileSync('materiais/producao.log', 'utf8')
>   .trim().split('\n').map(l => JSON.parse(l));
> ```

---

## Parte 2 — Teste "Vazamento ao Vivo" na API

1. Em um terminal do VS Code, suba a API:
   ```bash
   node materiais/api-sem-log.js
   ```
2. Em **outro terminal** do VS Code, dispare um login com dados sensíveis:

   **No PowerShell (Windows):**
   ```powershell
   Invoke-RestMethod -Uri http://localhost:3000/login -Method POST -Body '{"email":"ana@senac.br","password":"MinhaSenha123","cpf":"123.456.789-00"}' -ContentType "application/json"
   ```

   **No Git Bash / Linux / Mac:**
   ```bash
   curl -X POST http://localhost:3000/login -H "Content-Type: application/json" -d '{"email":"ana@senac.br","password":"MinhaSenha123","cpf":"123.456.789-00"}'
   ```

3. Olhe o terminal do servidor: **a senha e o CPF vazaram em texto puro!**

---

## Parte 3 — Missão de Blindagem (`api-sem-log.js`)

Refatore `materiais/api-sem-log.js` para:
- [ ] Emitir **100% dos logs em JSON** (`timestamp` UTC, `level`, `correlation_id`, `route`).
- [ ] Gerar `correlation_id` com `crypto.randomUUID()` (ou reaproveitar `req.headers['x-correlation-id']`) e devolver no header `X-Correlation-Id`.
- [ ] Mascarar `password`, `senha`, `token` e `cpf` com `"[REDACTED]"` antes de logar.
- [ ] Rodar o teste novamente e comprovar que nenhum dado sensível aparece no terminal.
