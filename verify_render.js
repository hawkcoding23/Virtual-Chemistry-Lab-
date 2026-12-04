const http = require('http');
const { WebSocket } = require('ws');

async function getList() {
  return new Promise((resolve, reject) => {
    http.get('http://localhost:9222/json/list', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    }).on('error', reject);
  });
}

const targets = await getList();
const target = targets.find(t => t.url.startsWith('http://localhost:5183'));
if (!target) { console.log('NO TARGET'); process.exit(1); }
console.log('TARGET:', target.url);

const ws = new WebSocket(target.webSocketDebuggerUrl);
let id = 0;
const send = (m, p) => ws.send(JSON.stringify({ id: ++id, method: m, params: p }));

ws.on('open', () => {
  send('Runtime.enable');
  send('Log.enable');
  send('Page.enable');
  send('Page.reload', { ignoreCache: true });
});

ws.on('message', data => {
  const msg = JSON.parse(data);
  if (msg.method === 'Runtime.exceptionThrown') {
    console.log('[EXCEPTION]', msg.params.exceptionDetails.text);
  }
});

setTimeout(async () => {
  const mid = ++id;
  const r = await new Promise(res => {
    const h = (ev) => { const m = JSON.parse(ev.data); if (m.id === mid) { ws.removeEventListener('message', h); res(m); } };
    ws.addEventListener('message', h);
    ws.send(JSON.stringify({ id: mid, method: 'Runtime.evaluate', params: { expression:
      `JSON.stringify({
        rootLen: document.getElementById('root')?.innerHTML?.length || 0,
        hasCanvas: !!document.querySelector('canvas'),
        bodyText: document.body.innerText.slice(0, 200),
        reactRoot: !!document.querySelector('#root > div')
      })`
    , returnByValue: true } }));
  });
  console.log('STATE:', r.result?.result?.value);
  ws.close();
  process.exit(0);
}, 10000);