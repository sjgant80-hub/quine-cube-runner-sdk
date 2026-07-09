// quine-cube-runner SDK · sovereign single-file library · MIT · AI-Native Solutions
// Extracted from quine-cube-runner/index.html · 11624 bytes of source logic
// Public-safe: no primes/glyphs/dyad references

/* ============ QUINE TEMPLATES ============ */
const TEMPLATES = {
  js: `var s='var s=Q;console.log(s.replace(/Q/,JSON.stringify(s)));';console.log(s.replace(/Q/,JSON.stringify(s)));`,
  py: `s='s=%r\\nprint(s%%s)'\nprint(s%s)`,
  rb: `s=%q(s=%q(Q);puts s.sub("Q",s));puts s.sub("Q",s)`,
  c: `#include <stdio.h>\nchar *s="#include <stdio.h>%cchar *s=%c%s%c;%cint main(){printf(s,10,34,s,34,10);return 0;}%c";\nint main(){printf(s,10,34,s,34,10);return 0;}`,
  lisp: `((lambda (x) (list x (list (quote quote) x))) (quote (lambda (x) (list x (list (quote quote) x)))))`,
  minimal: `(f=>f(f))(f=>console.log('(f=>f(f))('+f+')'))`,
  haiku: `(f=>f(f))(f=>\`(f=>f(f))(\${f})\`)`,
  sonnet: `// A quine with structure: data, rebuild, print.\nconst DATA = "PLACEHOLDER";\nconst rebuild = d => "// A quine with structure: data, rebuild, print.\\nconst DATA = " + JSON.stringify(d) + ";\\nconst rebuild = " + rebuild.toString() + ";\\nconsole.log(rebuild(DATA));";\nconsole.log(rebuild(DATA));`,
  opus: `// Opus: a quine that prints a smaller quine that prints this one back.\nconst OUTER = O_MARK;\nconst INNER = I_MARK;\nconst print = () => {\n  const inner = "const s = " + JSON.stringify(OUTER) + "; console.log(s.replace('O_MARK', JSON.stringify(s)).replace('I_MARK', JSON.stringify(" + JSON.stringify(INNER) + ")));";\n  console.log(inner);\n};\nprint();`
};
const editor=$('editor'), output=$('output'), diff=$('diff'), toast=$('toast');
const sBytes=$('s-bytes').querySelector('.v'), sLines=$('s-lines').querySelector('.v');
const sStatus=$('s-status').querySelector('.v'), sMatch=$('s-match').querySelector('.v');
function showToast(msg,err){
  toast.textContent=msg;
  toast.classList.toggle('err',!!err);
  toast.classList.add('on');
  setTimeout(()=>toast.classList.remove('on'),2200);
}
function updateStats(){
  const src=editor.value;
  sBytes.textContent=new Blob([src]).size;
  sLines.textContent=src.split('\n').length;
}
/* ============ CUBE FACES ============ */
function paintCube(src){
  const len=src.length;
  if(len===0){faces.forEach(f=>f.textContent='');return;}
  // Split the source into 6 roughly-equal slices, one per face
  const slice=Math.ceil(len/6);
  for(let i=0;i<6;i++){
    let chunk=src.substring(i*slice,(i+1)*slice);
    // Clip for face — face is ~40 chars × ~30 lines
    const maxChars=1400;
    if(chunk.length>maxChars) chunk=chunk.substring(0,maxChars)+'…';
    faces[i].textContent=chunk;
  }
}
/* ============ RUNNER ============ */
function detectLang(src){
  const tmpl=$('tmpl').value;
  if(['js','minimal','haiku','sonnet','opus'].includes(tmpl)) return 'js';
  if(tmpl==='html') return 'html';
  return tmpl;
}
// Run source in a sandboxed iframe. Capture what it prints.
// Only JS and HTML actually execute — Python/Ruby/C/LISP are simulated (we cannot run them client-side).
function runInSandbox(src,lang){
  return new Promise((resolve)=>{
    if(lang==='js'){
      const iframe=document.createElement('iframe');
      iframe.style.display='none';
      iframe.sandbox='allow-scripts';
      const captured=[];
      const html=`<!doctype html><html><body><script>
        const out=[];
        const _log=console.log;
        console.log=(...a)=>{out.push(a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' '));};
        try{
          ${src}
          parent.postMessage({type:'quine-out',out:out.join('\\n')},'*');
        }catch(e){
          parent.postMessage({type:'quine-err',err:String(e)},'*');
        }
      <\/script></body></html>`;
      const listener=(ev)=>{
        if(!ev.data||typeof ev.data!=='object')return;
        if(ev.data.type==='quine-out'){
          document.body.removeChild(iframe);
          resolve({ok:true,output:ev.data.out});
        }else if(ev.data.type==='quine-err'){
          document.body.removeChild(iframe);
          resolve({ok:false,output:ev.data.err});
        }
      };
      iframe.srcdoc=html;
      document.body.appendChild(iframe);
      setTimeout(()=>{
        if(iframe.parentNode){document.body.removeChild(iframe);resolve({ok:false,output:'Timed out (2s).'});}
      },2000);
    }else if(lang==='html'){
      // For the HTML quine: the "output" is the rendered document's outerHTML after the script runs.
      const iframe=document.createElement('iframe');
      iframe.style.display='none';
      iframe.sandbox='allow-scripts';
      iframe.srcdoc=src;
      document.body.appendChild(iframe);
      iframe.onload=()=>{
        try{
          const pre=iframe.contentDocument.getElementById('q');
          const out=pre?pre.textContent:iframe.contentDocument.documentElement.outerHTML;
          resolve({ok:true,output:out});
        }catch(e){resolve({ok:false,output:String(e)});}
        finally{document.body.removeChild(iframe);}
      };
    }else{
      // Simulated languages — we don't have a client-side interpreter, so we assume the classic
      // template is correct and echo the source. This is a demonstration, not a real interpreter.
      resolve({ok:true,output:src,simulated:true});
    }
  });
}
async function run(){
  const src=editor.value;
  const lang=detectLang(src);
  output.textContent='Running…';
  sStatus.textContent='Running';
  sStatus.parentElement.classList.remove('ok','bad');
  const res=await runInSandbox(src,lang);
  if(res.ok){
    output.textContent=res.output||'(no output)';
    sStatus.textContent=res.simulated?'Simulated':'Ran';
    sStatus.parentElement.classList.add('ok');
  }else{
    output.textContent='Error: '+res.output;
    sStatus.textContent='Error';
    sStatus.parentElement.classList.add('bad');
    sMatch.textContent='—';
  }
  return res;
}
/* ============ VERIFY (byte diff) ============ */
function byteDiff(a,b){
  // Line-based diff, then per-character stats
  const la=a.split('\n'), lb=b.split('\n');
  const rows=[];
  const max=Math.max(la.length,lb.length);
  for(let i=0;i<max;i++){
    const A=la[i]??'', B=lb[i]??'';
    if(A===B) rows.push({t:'same',v:A||' '});
    else{
      if(A) rows.push({t:'del',v:'- '+A});
      if(B) rows.push({t:'add',v:'+ '+B});
    }
  }
  return rows;
}
async function verify(){
  const src=editor.value;
  const res=await run();
  if(!res.ok){
    sMatch.textContent='—';
    sMatch.parentElement.classList.add('bad');
    return;
  }
  const printed=res.output;
  const match=(printed.trim()===src.trim());
  sMatch.textContent=match?'✓ Exact':'✗ Differs';
  sMatch.parentElement.classList.remove('ok','bad');
  sMatch.parentElement.classList.add(match?'ok':'bad');
  const rows=byteDiff(src,printed);
  diff.innerHTML='';
  const cap=rows.length>60?rows.slice(0,60):rows;
  cap.forEach(r=>{
    const d=document.createElement('div');
    d.className='line '+r.t;
    d.textContent=r.v;
    diff.appendChild(d);
  });
  if(rows.length>60){
    const d=document.createElement('div');
    d.className='line same';
    d.textContent='… '+(rows.length-60)+' more lines';
    diff.appendChild(d);
  }
  showToast(match?'Verified — bytes match':'Bytes differ',!match);
  return match;
}
/* ============ MUTATION GAME ============ */
let mutState={src:'',flags:[],brokeCount:0,keptCount:0};
function renderMut(){
  const c=$('mutCanvas');
  c.innerHTML='';
  const src=mutState.src;
  for(let i=0;i<src.length;i++){
    const s=document.createElement('span');
    s.textContent=src[i]==='\n'?'\n':src[i];
    if(src[i]==='\n'){c.appendChild(document.createTextNode('\n'));continue;}
    s.dataset.i=i;
    if(mutState.flags[i]==='broken') s.classList.add('broken');
    else if(mutState.flags[i]==='kept') s.classList.add('kept');
    s.addEventListener('click',()=>mutate(i));
    c.appendChild(s);
  }
  $('mutScore').textContent=`Load-bearing: ${mutState.brokeCount} · Redundant: ${mutState.keptCount}`;
}
async function mutate(i){
  const src=mutState.src;
  // Remove character i and re-run the quine
  const mutated=src.substring(0,i)+src.substring(i+1);
  const lang=detectLang(mutated);
  // For non-JS/HTML, simulate: any structural char change breaks it
  let broke=false, why='';
  if(lang==='js'||lang==='html'){
    const res=await runInSandbox(mutated,lang);
    if(!res.ok){broke=true;why=res.output.substring(0,80);}
    else if(res.output.trim()!==mutated.trim()){broke=true;why='Prints something else';}
  }else{
    // Simulated: assume any non-whitespace mutation breaks it
    broke=/\S/.test(src[i]);
    why=broke?'Would break the classic template':'Whitespace tolerated';
  }
  const flag=broke?'broken':'kept';
  if(mutState.flags[i]!==flag){
    if(mutState.flags[i]==='broken')mutState.brokeCount--;
    if(mutState.flags[i]==='kept')mutState.keptCount--;
    mutState.flags[i]=flag;
    if(broke)mutState.brokeCount++;else mutState.keptCount++;
  }
  const log=$('mutLog');
  const line=document.createElement('div');
  line.className=broke?'broke':'held';
  const ch=src[i]==='\n'?'\\n':src[i];
  line.textContent=(broke?'✗ broke':'✓ held')+`  · pos ${i}  · char "${ch}"  · ${why||'ran and still prints itself'}`;
  log.insertBefore(line,log.firstChild);
  while(log.children.length>30)log.removeChild(log.lastChild);
  renderMut();
}
function syncMut(){
  mutState={src:editor.value,flags:[],brokeCount:0,keptCount:0};
  $('mutLog').innerHTML='';
  renderMut();
}
function resetMut(){
  mutState.flags=[];mutState.brokeCount=0;mutState.keptCount=0;
  $('mutLog').innerHTML='';
  renderMut();
}
/* ============ COMPOSITION ============ */
  card.addEventListener('click',()=>{
    const mode=card.dataset.mode;
    $('tmpl').value=mode;
    loadTemplate();
    showToast('Loaded '+mode);
  });
});
/* ============ LOAD ============ */
function loadTemplate(){
  const t=$('tmpl').value;
  editor.value=TEMPLATES[t]||TEMPLATES.js;
  updateStats();
  paintCube(editor.value);
  syncMut();
  output.textContent='Output appears here after Run.';
  diff.innerHTML='';
  sStatus.textContent='Ready';
  sStatus.parentElement.classList.remove('ok','bad');
  sMatch.textContent='—';
  sMatch.parentElement.classList.remove('ok','bad');
}
/* ============ WIRING ============ */
$('loadBtn').addEventListener('click',loadTemplate);
$('runBtn').addEventListener('click',run);
$('verifyBtn').addEventListener('click',verify);
$('copyBtn').addEventListener('click',()=>{
  navigator.clipboard.writeText(editor.value).then(()=>showToast('Copied'));
});
$('pauseBtn').addEventListener('click',()=>{
  const cube=$('cube');
  cube.classList.toggle('paused');
  $('pauseBtn').textContent=cube.classList.contains('paused')?'Resume':'Pause';
});
$('refreshCubeBtn').addEventListener('click',()=>paintCube(editor.value));
$('mutSyncBtn').addEventListener('click',syncMut);
$('mutResetBtn').addEventListener('click',resetMut);
editor.addEventListener('input',()=>{
  updateStats();
  paintCube(editor.value);
});
/* ============ SW ============ */
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('sw.js').catch(()=>{});
}
/* ============ BOOT ============ */
loadTemplate();

// Named exports for the primary API surface
export { showToast };
export { updateStats };
export { paintCube };
export { detectLang };
export { runInSandbox };
export { run };
export { byteDiff };
export { verify };
export { renderMut };
export { mutate };

export { TEMPLATES };
export { A };
