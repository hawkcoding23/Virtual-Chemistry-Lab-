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
  send('Page.reload', { ignoreCache: true });
};

let firstRender = true;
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
  // Check rendering state
  const mid = ++id;
  const r = await new Promise(res => {
    const h = (ev) => { const m = JSON.parse(ev.data); if (m.id === mid) { ws.removeEventListener('message', h); res(m); } };
    ws.addEventListener('message', h);
    ws.send(JSON.stringify({ id: mid, method: 'Runtime.evaluate', params: { expression: `{
      root: document.getElementById("root")?.innerHTML?.length || 0,
      bodyText: document.body.innerText.slice(0, 300),
      canvas: document.querySelector("canvas")?.width + "x" + document.querySelector("canvas")?.height,
      phase: window.__REACT_DEVTOOLS_GLOBAL_HOOK__?.renderers?.size || "no-devtools"
    }` , returnByValue: true } }));
  });
  console.log('RENDER STATE:', JSON.stringify(r.result?.result?.value));

  // Check for three.js scene
  const mid2 = ++id;
  const r2 = await new Promise(res => {
    const h = (ev) => { const m = JSON.parse(ev.data); if (m.id === mid2) { ws.removeEventListener('message', h); res(m); } };
    ws.addEventListener('message', h);
    ws.send(JSON.stringify({ id: mid2, method: 'Runtime.evaluate', params: { expression: `{
      canvasCount: document.querySelectorAll("canvas").length,
      webgl: document.querySelector("canvas")?.getContext("webgl2") ? "yes" : "no",
      r3fRoots: document.querySelectorAll("[data-r3f-root]").length
    }` , returnByValue: true } }));
  });
  console.log('WEBGL STATE:', JSON.stringify(r2.result?.result?.value));

  ws.close();
  process.exit(0);
}, 12000);