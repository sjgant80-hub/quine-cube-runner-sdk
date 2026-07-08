# @ai-native-solutions/quine-cube-runner-sdk

Sovereign SDK for **Quine Cube Runner** — programs that print themselves, visualised as a spinning 3D cube. Runs on your device. Nothing leaves it.

The SDK exposes the same ten built-in quine templates, sandboxed iframe/Node-VM runner, byte-diff verifier, mutation game, and six-face CSS 3D cube visualiser that power the [quine-cube-runner](https://github.com/sjgant80-hub/quine-cube-runner) browser app. Use it to embed self-replicating-program tools in any web app, Node service, or teaching material.

## Install

```bash
npm install @ai-native-solutions/quine-cube-runner-sdk
```

## Quick start

```js
import {
  loadTemplate, run, verify, mutateDelete, sliceForCube
} from '@ai-native-solutions/quine-cube-runner-sdk';

// 1. Load one of ten built-in templates.
const src = loadTemplate('minimal');

// 2. Run it in a sandbox (iframe in browsers, node:vm in Node).
const res = await run(src, 'minimal');
console.log('printed:', res.output);

// 3. Verify byte-for-byte that it's a real quine.
const v = verify(src, res.output);
console.log('quine?', v.identical, '· matched lines', v.matchedLines);

// 4. Mutation game — is character 42 load-bearing?
const m = await mutateDelete(src, 42, 'minimal');
console.log(m.broke ? 'load-bearing' : 'redundant', '·', m.why);

// 5. Slice the source across six cube faces.
const faces = sliceForCube(src);
console.log(faces.map(f => `${f.label}: ${f.text.length} chars`));
```

## The ten templates

| key       | label             | runs in    |
|-----------|-------------------|------------|
| `js`      | JavaScript        | js sandbox |
| `minimal` | Minimal (JS)      | js sandbox |
| `haiku`   | Haiku (short)     | js sandbox |
| `sonnet`  | Sonnet (structured)| js sandbox |
| `opus`    | Opus (nested)     | js sandbox |
| `html`    | HTML              | html sandbox |
| `py`      | Python            | simulated  |
| `rb`      | Ruby              | simulated  |
| `c`       | C                 | simulated  |
| `lisp`    | LISP              | simulated  |

Simulated languages return the source unchanged — the classic textbook quines are asserted correct rather than executed client-side.

## Full API surface

### Quines (`/quines`)

- `TEMPLATES` — record of `LanguageKey → source`
- `COMPOSITION` — haiku / sonnet / opus tier metadata
- `LANG_META` — `{ runsIn, label }` per key
- `loadTemplate(language)` → source string
- `listTemplates()` → `[{ key, label, runsIn, bytes }, ...]`
- `detectLang(language)` → `'js' | 'html' | 'simulated'`

### Runner (`/runner`)

- `run(source, language, { timeoutMs? })` → `{ ok, output, simulated?, error? }`
  - JS: sandboxed iframe (`allow-scripts` only) in browsers · `node:vm` in Node
  - HTML: `srcdoc` iframe · reads `<pre id=q>` or `documentElement.outerHTML`
  - Simulated (py/rb/c/lisp): echoes source with `simulated: true`

### Verify (`/verify`)

- `verify(source, output)` → `{ identical, diff, sourceBytes, outputBytes, matchedLines, totalLines }`
- `byteDiff(a, b)` → `[{ t: 'same'|'add'|'del', v }, ...]`

### Mutate (`/mutate`)

- `mutateDelete(source, position, language)` → `{ broke, valid, output, mutated, why }`
- `mutateReplace(source, position, char, language)` → same shape
- `newMutationState(source)` / `applyMutationResult(state, position, result)` — track a running mutation game

### Cube (`/cube`)

- `sliceForCube(source)` → six-face slice records `{ face, label, text, transform }`
- `paintCube(cubeEl, source)` — paint an existing `.face .txt` DOM structure
- `attachCube(container, source)` — build the full cube + inject keyframes · returns `{ cubeEl, repaint, pause, resume }`

## Playground

The [`docs/`](./docs) directory is a fully interactive playground that renders every part of the SDK end to end — load a template, run it, verify byte-match, click any character to test its load-bearingness, and watch the source spin on a live cube. Deployed at `https://sjgant80-hub.github.io/quine-cube-runner-sdk/`.

## Estate

- Companion app: [quine-cube-runner](https://github.com/sjgant80-hub/quine-cube-runner) · the browser-native version
- MCP server: [quine-cube-runner-mcp](https://github.com/sjgant80-hub/quine-cube-runner-mcp) · MCP wrapper
- HTTP proxy: [quine-cube-runner-api](https://github.com/sjgant80-hub/quine-cube-runner-api) · REST endpoints

## License

MIT · AI-Native Solutions
