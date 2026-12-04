const list = await (await fetch('http://localhost:9222/json/list')).json();
const target = list.find(t => t.url.startsWith('http://localhost:5183'));
if (!target) { console.log('NO TARGET'); process.exit(1); }
console.log('TARGET:', target.url);

const ws = new WebSocket(target.webSocketDebuggerUrl);
let id = 0;
const send = (method, params = {}) => ws.send(JSON.stringify({ id: ++id, method, params }));

ws.onopen = () => {
  send('Runtime.enable');
  send('Log.enable');
  send('Page.enable');
  // re-navigate so we capture errors from the start
  send('Page.reload', { ignoreCache: true });
};

ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.method === 'Log.entryAdded') {
    const e = msg.params.entry;
    if (e.level === 'error' || e.level === 'warning') {
      console.log(`[${e.level.toUpperCase()}] ${e.text}  ${e.url || ''}:${e.lineNumber || ''}`);
    }
  }
  if (msg.method === 'Runtime.consoleAPICalled') {
    const t = msg.params.type;
    if (t === 'error' || t === 'warning') {
      const text = (msg.params.args || []).map(a => a.value ?? a.description ?? a.type).join(' ');
      console.log(`[CONSOLE ${t}] ${text}`);
    }
  }
  if (msg.method === 'Runtime.exceptionThrown') {
    const d = msg.params.exceptionDetails;
    console.log('[EXCEPTION]', d.text, d.exception?.description || '');
    if (d.stackTrace) d.stackTrace.callFrames.slice(0, 6).forEach(f => console.log('   at', f.functionName, `${f.url}:${f.lineNumber + 1}:${f.columnNumber + 1}`));
  }
};

setTimeout(async () => {
  const r = await (async () => {
    const mid = ++id;
    return new Promise(res => {
      const h = (ev) => { const m = JSON.parse(ev.data); if (m.id === mid) { ws.removeEventListener('message', h); res(m); } };
      ws.addEventListener('message', h);
      ws.send(JSON.stringify({ id: mid, method: 'Runtime.evaluate', params: { expression: 'document.getElementById("root")?.innerHTML?.length + " chars | body: " + document.body.innerText.slice(0,200)' , returnByValue: true } }));
    });
  })();
  console.log('ROOT STATE:', JSON.stringify(r.result?.result?.value));
  ws.close();
  process.exit(0);
}, 9000);
