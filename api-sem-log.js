// Refatore este arquivo substituindo console.log por logger JSON estruturado
// com timestamp, level, correlation_id e mascaramento de password/cpf!
const http = require('node:http');

const server = http.createServer((req, res) => {
  console.log('Chegou requisicao em ' + req.url);
  if (req.url === '/login' && req.method === 'POST') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      console.log('Tentativa de login com dados: ' + body); // PERIGO LGPD!
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
    });
    return;
  }
  res.writeHead(200);
  res.end('API rodando');
});

server.listen(3000, () => console.log('Servidor na porta 3000'));
