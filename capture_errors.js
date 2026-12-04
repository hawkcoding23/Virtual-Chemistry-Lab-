(async () => {
  const http = require('http');
  const url = require('url');
  const {WebSocket} = globalThis;

  async function getList() {
    return new Promise((resolve, reject) => {
      const req = http.get('http://localhost:9222/json/list', (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(JSON.parse(data)));
      });
      req.on('error', reject);
    });
  }

  const targets = await getList();
  const target = targets.find(t => t.url === 'http://localhost:5173' || t.url === 'http://localhost:5183');
  if (!target) {
    console.error('Target not found');
    process.exit(1);
  }

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  let id = 0;
  const pending = {};

  ws.on('open', () => {
    ws.send(JSON.stringify({id: ++id, method: 'Runtime.enable'}));
    ws.send(JSON.stringify({id: ++id, method: 'Log.enable'}));
  });

  ws.on('message', data => {
    const msg = JSON.parse(data);
    if (msg.method === 'Log.entryAdded') {
      const entry = msg.params.entry;
      if (entry.level === 'error' || entry.level === 'warning') {
        console.log('CONSOLE:', entry.level, entry.text);
      }
    }
    if (msg.method === 'Runtime.consoleAPICalled') {
      const args = msg.params.args || [];
      args.forEach(a => {
        if (a.value && typeof a.value === 'string') {
          console.log('CONSOLE API:', a.value);
        }
      });
    }
    if (msg.id && pending[msg.id]) {
      pending[msg.id](msg);
    }
  });

  setTimeout(() => {
    ws.close();
    process.exit(0);
  }, 10000);
})();