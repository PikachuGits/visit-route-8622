import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
const html = new URL('../dist/index.html',import.meta.url);
const server = createServer((req,res) => {
  if (!['/', '/index.html'].includes(req.url)) return res.writeHead(404).end();
  res.writeHead(200, {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}).end(readFileSync(html));
});
server.listen(Number(process.env.PORT ?? 4173), '127.0.0.1', () => console.log('http://127.0.0.1:' + server.address().port + '/'));
