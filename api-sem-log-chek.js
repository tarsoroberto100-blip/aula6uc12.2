// API blindada: logger JSON estruturado, correlation_id e mascaramento LGPD
const http = require('node:http');
const crypto = require('node:crypto');

// ---------- Mascaramento de dados sensiveis ----------
const CHAVES_SENSIVEIS = /^(password|senha|token|cpf)$/i;
const REDACTED = '[REDACTED]';

function mascarar(valor) {
  if (Array.isArray(valor)) return valor.map(mascarar);
  if (valor && typeof valor === 'object') {
    return Object.fromEntries(
      Object.entries(valor).map(([k, v]) => [k, CHAVES_SENSIVEIS.test(k) ? REDACTED : mascarar(v)])
    );
  }
  return valor;
}

// ---------- Logger JSON (100% das linhas em JSON, timestamp UTC) ----------
function log(level, correlation_id, route, extra = {}) {
  console.log(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      correlation_id,
      route,
      ...mascarar(extra),
    })
  );
}

const server = http.createServer((req, res) => {
  const inicio = Date.now();
  const route = (req.url || '/').split('?')[0];

  // Reaproveita o id do cliente (se vier) ou gera um novo; devolve no header
  const header = req.headers['x-correlation-id'];
  const correlation_id = (Array.isArray(header) ? header[0] : header) || crypto.randomUUID();
  res.setHeader('X-Correlation-Id', correlation_id);

  log('INFO', correlation_id, route, { msg: 'requisicao recebida', method: req.method });

  res.on('finish', () => {
    log('INFO', correlation_id, route, {
      msg: 'resposta enviada',
      status: res.statusCode,
      latency_ms: Date.now() - inicio,
    });
  });

  if (route === '/login' && req.method === 'POST') {
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => {
      let dados;
      try {
        dados = JSON.parse(body);
      } catch {
        // Corpo invalido: nunca loga o texto bruto (poderia conter dados sensiveis)
        log('WARN', correlation_id, route, { msg: 'login com corpo JSON invalido', body_bytes: Buffer.byteLength(body) });
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ ok: false, error: 'JSON invalido' }));
      }
      log('INFO', correlation_id, route, { msg: 'tentativa de login', dados }); // mascarado pelo logger
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
    });
    return;
  }

  res.writeHead(200);
  res.end('API rodando');
});

server.listen(3000, () => log('INFO', 'startup', '-', { msg: 'Servidor na porta 3000' }));