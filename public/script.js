const usernameInput = document.getElementById('username');
const connectButton = document.getElementById('connect');
const messageInput = document.getElementById('message');
const sendButton = document.getElementById('send');
const messages = document.getElementById('messages');
const status = document.getElementById('status');
let socket;

function addMessage(message) {
  const item = document.createElement('li');
  item.textContent = message.type === 'chat'
    ? message.username + ': ' + message.text
    : message.text;
  messages.appendChild(item);
}

connectButton.addEventListener('click', () => {
  const protocol = location.protocol === 'https:' ? 'wss' : 'ws';
  socket = new WebSocket(protocol + '://' + location.host + '?username=' + encodeURIComponent(usernameInput.value || 'Anonymous'));
  socket.addEventListener('open', () => {
    status.textContent = 'Connected';
    messageInput.disabled = false;
    sendButton.disabled = false;
    connectButton.disabled = true;
  });
  socket.addEventListener('message', event => addMessage(JSON.parse(event.data)));
  socket.addEventListener('close', () => {
    status.textContent = 'Disconnected';
    messageInput.disabled = true;
    sendButton.disabled = true;
    connectButton.disabled = false;
  });
});

function sendMessage() {
  const text = messageInput.value.trim();
  if (!text || !socket) return;
  socket.send(JSON.stringify({ username: usernameInput.value || 'Anonymous', text }));
  messageInput.value = '';
}

sendButton.addEventListener('click', sendMessage);
messageInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') sendMessage();
});
