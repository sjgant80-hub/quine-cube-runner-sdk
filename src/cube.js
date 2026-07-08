// @ai-native-solutions/quine-cube-runner-sdk · cube.js
// 6-face CSS 3D cube visualiser. The source is sliced into 6 roughly-equal
// chunks, one per face. In the browser, `attachCube(el, source)` paints an
// existing `.face .txt` DOM structure. In Node, `sliceForCube(source)` returns
// the six slices as an array for offscreen use.

const FACE_MAX_CHARS = 1400;

/**
 * Slice a source into 6 face-sized chunks.
 * @param {string} source
 * @param {{ maxCharsPerFace?: number }} [opts]
 * @returns {Array<{ face: number, label: string, text: string, transform: string }>}
 */
export function sliceForCube(source, opts = {}) {
  const src = String(source);
  const maxChars = opts.maxCharsPerFace ?? FACE_MAX_CHARS;
  const len = src.length;
  const slice = Math.max(1, Math.ceil(len / 6));
  const faces = [];
  const transforms = [
    'translateZ(140px)',
    'rotateY(180deg) translateZ(140px)',
    'rotateY(90deg) translateZ(140px)',
    'rotateY(-90deg) translateZ(140px)',
    'rotateX(90deg) translateZ(140px)',
    'rotateX(-90deg) translateZ(140px)'
  ];
  for (let i = 0; i < 6; i++) {
    let chunk = src.substring(i * slice, (i + 1) * slice);
    if (chunk.length > maxChars) chunk = chunk.substring(0, maxChars) + '…';
    faces.push({
      face: i + 1,
      label: 'Face ' + (i + 1),
      text: chunk,
      transform: transforms[i]
    });
  }
  return faces;
}

/**
 * Paint an existing cube DOM structure — expects `.face .txt` children.
 * @param {HTMLElement} cubeEl - element with 6 `.face` children each containing `.txt`
 * @param {string} source
 */
export function paintCube(cubeEl, source) {
  if (!cubeEl || typeof cubeEl.querySelectorAll !== 'function') {
    throw new Error('paintCube requires a DOM element with 6 .face .txt children');
  }
  const slices = sliceForCube(source);
  const faces = cubeEl.querySelectorAll('.face .txt');
  slices.forEach((slice, i) => {
    if (faces[i]) faces[i].textContent = slice.text;
  });
}

/**
 * Build a full cube DOM structure with CSS in a target container.
 * Convenience for embedding.
 */
export function attachCube(container, source) {
  if (typeof document === 'undefined') throw new Error('attachCube requires a browser DOM');
  const wrap = document.createElement('div');
  wrap.className = 'qcr-cube-wrap';
  wrap.style.cssText = 'perspective:1200px;height:420px;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden';
  const cube = document.createElement('div');
  cube.className = 'qcr-cube';
  cube.style.cssText = 'position:relative;width:280px;height:280px;transform-style:preserve-3d;animation:qcr-spin 22s linear infinite';
  const slices = sliceForCube(source);
  for (const s of slices) {
    const face = document.createElement('div');
    face.className = 'face f' + s.face;
    face.style.cssText = `position:absolute;width:280px;height:280px;background:rgba(42,42,48,0.86);border:1px solid #7a9c7e;color:#e8e4db;font-family:monospace;font-size:9px;line-height:1.35;padding:12px;overflow:hidden;white-space:pre;transform:${s.transform}`;
    const label = document.createElement('div');
    label.className = 'flabel';
    label.style.cssText = 'position:absolute;top:6px;right:10px;font-family:monospace;font-size:9px;color:#d4a052;letter-spacing:0.14em;text-transform:uppercase;opacity:0.8';
    label.textContent = s.label;
    const txt = document.createElement('div');
    txt.className = 'txt';
    txt.textContent = s.text;
    face.appendChild(label);
    face.appendChild(txt);
    cube.appendChild(face);
  }
  wrap.appendChild(cube);
  // Inject keyframes once
  if (!document.getElementById('qcr-cube-style')) {
    const style = document.createElement('style');
    style.id = 'qcr-cube-style';
    style.textContent = '@keyframes qcr-spin{from{transform:rotateX(-18deg) rotateY(0deg)}to{transform:rotateX(-18deg) rotateY(360deg)}}';
    document.head.appendChild(style);
  }
  container.appendChild(wrap);
  return {
    cubeEl: cube,
    repaint: (src) => paintCube(cube, src),
    pause:   () => { cube.style.animationPlayState = 'paused'; },
    resume:  () => { cube.style.animationPlayState = 'running'; }
  };
}
