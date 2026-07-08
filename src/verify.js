// @ai-native-solutions/quine-cube-runner-sdk · verify.js
// Byte-diff verifier: compare a quine's source against what it printed.
// The "quineness" test is: does the trimmed printed output equal the trimmed source?
// A line-based diff is also produced for display.

/**
 * Line-based diff.
 * @param {string} a - the source
 * @param {string} b - the output
 * @returns {Array<{ t: 'same'|'add'|'del', v: string }>}
 */
export function byteDiff(a, b) {
  const la = String(a).split('\n');
  const lb = String(b).split('\n');
  const rows = [];
  const max = Math.max(la.length, lb.length);
  for (let i = 0; i < max; i++) {
    const A = la[i] ?? '';
    const B = lb[i] ?? '';
    if (A === B) rows.push({ t: 'same', v: A || ' ' });
    else {
      if (A) rows.push({ t: 'del', v: '- ' + A });
      if (B) rows.push({ t: 'add', v: '+ ' + B });
    }
  }
  return rows;
}

/**
 * Verify that a source is a quine of its output.
 * @param {string} source
 * @param {string} output
 * @returns {{ identical: boolean, diff: Array, sourceBytes: number, outputBytes: number, matchedLines: number, totalLines: number }}
 */
export function verify(source, output) {
  const src = String(source);
  const out = String(output);
  const identical = src.trim() === out.trim();
  const diff = byteDiff(src, out);
  const matchedLines = diff.filter(r => r.t === 'same').length;
  const totalLines = diff.length;
  return {
    identical,
    diff,
    sourceBytes: byteLength(src),
    outputBytes: byteLength(out),
    matchedLines,
    totalLines
  };
}

function byteLength(s) {
  if (typeof Blob !== 'undefined') return new Blob([s]).size;
  if (typeof Buffer !== 'undefined') return Buffer.byteLength(s, 'utf8');
  return s.length;
}
