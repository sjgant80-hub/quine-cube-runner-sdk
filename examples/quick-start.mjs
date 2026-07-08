// Quick start · runs in Node.
// Usage: npm run example  (or: node examples/quick-start.mjs)

import {
  VERSION, listTemplates, loadTemplate, run, verify,
  mutateDelete, sliceForCube
} from '../src/index.js';

console.log(`@ai-native-solutions/quine-cube-runner-sdk v${VERSION}\n`);

// 1. List built-in templates.
console.log('Templates:');
for (const t of listTemplates()) {
  console.log(`  ${t.key.padEnd(8)} · ${t.label.padEnd(20)} · ${t.runsIn.padEnd(9)} · ${t.bytes} bytes`);
}

// 2. Run and verify the minimal JS quine.
const src = loadTemplate('minimal');
console.log(`\nMinimal JS quine (${src.length} bytes):\n${src}\n`);

const res = await run(src, 'minimal');
console.log('output:', JSON.stringify(res.output));

const v = verify(src, res.output);
console.log(`identical: ${v.identical} · matched lines ${v.matchedLines}/${v.totalLines}`);

// 3. Mutation game — delete character 4 (the ')') and see if it still quines.
const m = await mutateDelete(src, 4, 'minimal');
console.log(`\nMutation @ pos 4 (removed '${src[4]}'): ${m.broke ? 'BROKE' : 'held'} · ${m.why}`);

// 4. Slice for cube.
const faces = sliceForCube(src);
console.log('\nCube faces:');
for (const f of faces) console.log(`  ${f.label}: ${f.text}`);
