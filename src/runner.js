// @ai-native-solutions/quine-cube-runner-sdk · runner.js
// Sandboxed quine execution. In the browser, JS runs in an iframe with
// allow-scripts only (no allow-same-origin) and stdout is captured by
// overriding console.log. HTML "runs" by loading srcdoc and reading the
// rendered <pre id=q> or documentElement.outerHTML. In Node, we use vm.
// Simulated languages (py, rb, c, lisp) echo the source — the templates
// are classic and their correctness is asserted, not executed.

import { detectLang } from './quines.js';

const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';

/**
 * Run a quine source in a sandbox.
 * @param {string} src - the source text
 * @param {string} language - one of the 10 template keys
 * @param {{ timeoutMs?: number }} [opts]
 * @returns {Promise<{ ok: boolean, output: string, simulated?: boolean, error?: string }>}
 */
export function run(src, language, opts = {}) {
  const lane = detectLang(language);
  const timeoutMs = opts.timeoutMs ?? 2000;
  if (lane === 'js')   return runJs(src, timeoutMs);
  if (lane === 'html') return runHtml(src, timeoutMs);
  // simulated: py / rb / c / lisp
  return Promise.resolve({ ok: true, output: src, simulated: true });
}

function runJs(src, timeoutMs) {
  if (isBrowser) return runJsInIframe(src, timeoutMs);
  return runJsInNodeVm(src, timeoutMs);
}

function runJsInIframe(src, timeoutMs) {
  return new Promise((resolve) => {
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.sandbox = 'allow-scripts';
    const html = `<!doctype html><html><body><script>
      const out=[];
      const _log=console.log;
      console.log=(...a)=>{out.push(a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' '));};
      window.onerror=(m,s,l,c,e)=>{parent.postMessage({type:'quine-err',err:String(m)},'*');return true;};
      try{
        ${src}
        parent.postMessage({type:'quine-out',out:out.join('\\n')},'*');
      }catch(e){
        parent.postMessage({type:'quine-err',err:String(e)},'*');
      }
    <\/script></body></html>`;
    let done = false;
    const finish = (result) => {
      if (done) return;
      done = true;
      window.removeEventListener('message', listener);
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      resolve(result);
    };
    const listener = (ev) => {
      if (!ev.data || typeof ev.data !== 'object') return;
      if (ev.data.type === 'quine-out') finish({ ok: true,  output: ev.data.out });
      else if (ev.data.type === 'quine-err') finish({ ok: false, output: ev.data.err, error: ev.data.err });
    };
    window.addEventListener('message', listener);
    iframe.srcdoc = html;
    document.body.appendChild(iframe);
    setTimeout(() => finish({ ok: false, output: `Timed out (${timeoutMs}ms).`, error: 'timeout' }), timeoutMs);
  });
}

async function runJsInNodeVm(src, timeoutMs) {
  const { runInNewContext } = await import('node:vm');
  const out = [];
  const sandbox = {
    console: {
      log: (...a) => out.push(a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '))
    },
    JSON, Math, Date, String, Number, Array, Object, Boolean
  };
  try {
    runInNewContext(src, sandbox, { timeout: timeoutMs, displayErrors: true });
    return { ok: true, output: out.join('\n') };
  } catch (e) {
    return { ok: false, output: String(e && e.message || e), error: String(e && e.message || e) };
  }
}

function runHtml(src, timeoutMs) {
  if (!isBrowser) {
    // In Node we can't run HTML/DOM — return the source as the "would-print" output.
    return Promise.resolve({ ok: true, output: src, simulated: true });
  }
  return new Promise((resolve) => {
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.sandbox = 'allow-scripts';
    iframe.srcdoc = src;
    let done = false;
    const finish = (result) => {
      if (done) return;
      done = true;
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      resolve(result);
    };
    iframe.onload = () => {
      try {
        const pre = iframe.contentDocument.getElementById('q');
        const out = pre ? pre.textContent : iframe.contentDocument.documentElement.outerHTML;
        finish({ ok: true, output: out });
      } catch (e) {
        finish({ ok: false, output: String(e), error: String(e) });
      }
    };
    document.body.appendChild(iframe);
    setTimeout(() => finish({ ok: false, output: `Timed out (${timeoutMs}ms).`, error: 'timeout' }), timeoutMs);
  });
}
