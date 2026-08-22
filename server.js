import http from 'http';
import fs from 'fs';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';

const PORT = 3001;
const publicDir = path.join(process.cwd(), 'public');
const server = http.createServer((req, res) => {
  const filePath = req.url === '/' ? path.join(publicDir, 'index.html') : path.join(publicDir, req.url);
  const contentType = filePath.endsWith('.js') ? 'text/javascript' : 'text/html';
  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
  });
});

const wss = new WebSocketServer({ server });
function broadcast(message) {
  const payload = JSON.stringify(message);
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) client.send(payload);
  }
}

wss.on('connection', (socket, request) => {
  const username = new URL(request.url, 'http://localhost').searchParams.get('username') || 'Anonymous';
  broadcast({ type: 'system', text: username + ' joined' });
  socket.on('message', raw => {
    const { username: messageUsername, text } = JSON.parse(raw.toString());
    broadcast({ type: 'chat', username: messageUsername, text });
  });
  socket.on('close', () => broadcast({ type: 'system', text: username + ' left' }));
});

server.listen(PORT, () => console.log('Chat server running at http://localhost:3001'));
