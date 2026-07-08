// @ai-native-solutions/quine-cube-runner-sdk · quines.js
// 10 built-in quine templates extracted verbatim from the quine-cube-runner source.
// A quine is a program that prints its own source. Some of these actually run
// client-side (js, html, minimal, haiku, sonnet, opus). The others (py, rb, c, lisp)
// are classic textbook quines whose correctness is asserted by the template; the
// runner returns them unchanged when executed in "simulated" mode.

export const TEMPLATES = {
  js: `var s='var s=Q;console.log(s.replace(/Q/,JSON.stringify(s)));';console.log(s.replace(/Q/,JSON.stringify(s)));`,
  py: `s='s=%r\\nprint(s%%s)'\nprint(s%s)`,
  rb: `s=%q(s=%q(Q);puts s.sub("Q",s));puts s.sub("Q",s)`,
  c: `#include <stdio.h>\nchar *s="#include <stdio.h>%cchar *s=%c%s%c;%cint main(){printf(s,10,34,s,34,10);return 0;}%c";\nint main(){printf(s,10,34,s,34,10);return 0;}`,
  html: `<!doctype html><html><body><pre id=q></pre><script>var s=document.documentElement.outerHTML;document.getElementById('q').textContent=s;<\/script></body></html>`,
  lisp: `((lambda (x) (list x (list (quote quote) x))) (quote (lambda (x) (list x (list (quote quote) x)))))`,
  minimal: `(f=>f(f))(f=>console.log('(f=>f(f))('+f+')'))`,
  haiku: `(f=>f(f))(f=>\`(f=>f(f))(\${f})\`)`,
  sonnet: `// A quine with structure: data, rebuild, print.\nconst DATA = "PLACEHOLDER";\nconst rebuild = d => "// A quine with structure: data, rebuild, print.\\nconst DATA = " + JSON.stringify(d) + ";\\nconst rebuild = " + rebuild.toString() + ";\\nconsole.log(rebuild(DATA));";\nconsole.log(rebuild(DATA));`,
  opus: `// Opus: a quine that prints a smaller quine that prints this one back.\nconst OUTER = O_MARK;\nconst INNER = I_MARK;\nconst print = () => {\n  const inner = "const s = " + JSON.stringify(OUTER) + "; console.log(s.replace('O_MARK', JSON.stringify(s)).replace('I_MARK', JSON.stringify(" + JSON.stringify(INNER) + ")));";\n  console.log(inner);\n};\nprint();`
};

// Composition tiers — the "haiku / sonnet / opus" naming from the app.
export const COMPOSITION = {
  haiku:  { level: 'Short',      desc: 'A tiny quine — three lines or fewer, no ceremony.' },
  sonnet: { level: 'Structured', desc: 'A quine with shape — declared data, a rebuilder, a print.' },
  opus:   { level: 'Nested',     desc: 'A quine that quotes another quine that quotes the first.' }
};

// Language metadata — which template names execute in a JS sandbox vs are simulated.
export const LANG_META = {
  js:      { runsIn: 'js',        label: 'JavaScript' },
  minimal: { runsIn: 'js',        label: 'Minimal (JS)' },
  haiku:   { runsIn: 'js',        label: 'Haiku (short)' },
  sonnet:  { runsIn: 'js',        label: 'Sonnet (structured)' },
  opus:    { runsIn: 'js',        label: 'Opus (nested)' },
  html:    { runsIn: 'html',      label: 'HTML' },
  py:      { runsIn: 'simulated', label: 'Python' },
  rb:      { runsIn: 'simulated', label: 'Ruby' },
  c:       { runsIn: 'simulated', label: 'C' },
  lisp:    { runsIn: 'simulated', label: 'LISP' }
};

/** Return the source of a built-in template. Throws on unknown language. */
export function loadTemplate(language) {
  const src = TEMPLATES[language];
  if (src === undefined) throw new Error(`Unknown template language: ${language}`);
  return src;
}

/** List of the ten template keys. */
export function listTemplates() {
  return Object.keys(TEMPLATES).map(key => ({
    key,
    label: LANG_META[key].label,
    runsIn: LANG_META[key].runsIn,
    bytes: TEMPLATES[key].length
  }));
}

/** Resolve the runtime lane a language uses: 'js' | 'html' | 'simulated'. */
export function detectLang(language) {
  const meta = LANG_META[language];
  return meta ? meta.runsIn : 'simulated';
}
