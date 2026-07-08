// @ai-native-solutions/quine-cube-runner-sdk · mutate.js
// Mutation game: delete character at position i, re-run, ask whether it still quines.
// Characters that break the quine are "load-bearing". Characters that don't are "redundant".

import { run } from './runner.js';
import { detectLang } from './quines.js';

/**
 * Test a single-character deletion mutation.
 * @param {string} source
 * @param {number} position - char index in the source
 * @param {string} language - one of the 10 template keys
 * @returns {Promise<{ broke: boolean, valid: boolean, output: string, mutated: string, why: string }>}
 */
export async function mutateDelete(source, position, language) {
  const src = String(source);
  if (position < 0 || position >= src.length) {
    return { broke: false, valid: true, output: '', mutated: src, why: 'out of range · no mutation applied' };
  }
  const mutated = src.substring(0, position) + src.substring(position + 1);
  const lane = detectLang(language);
  if (lane === 'js' || lane === 'html') {
    const res = await run(mutated, language);
    if (!res.ok) {
      return { broke: true, valid: false, output: res.output, mutated, why: (res.output || '').substring(0, 80) || 'runtime error' };
    }
    const stillQuines = res.output.trim() === mutated.trim();
    return {
      broke: !stillQuines,
      valid: stillQuines,
      output: res.output,
      mutated,
      why: stillQuines ? 'ran and still prints itself' : 'prints something else'
    };
  }
  // Simulated languages — any non-whitespace change is assumed to break the classic template.
  const broke = /\S/.test(src[position]);
  return {
    broke,
    valid: !broke,
    output: broke ? '' : mutated,
    mutated,
    why: broke ? 'would break the classic template' : 'whitespace tolerated'
  };
}

/**
 * Test a single-character replacement mutation (used by the API `mutate` endpoint).
 * @param {string} source
 * @param {number} position
 * @param {string} char - replacement character (empty string = deletion)
 * @param {string} language
 */
export async function mutateReplace(source, position, char, language) {
  const src = String(source);
  if (position < 0 || position >= src.length) {
    return { broke: false, valid: true, output: '', mutated: src, why: 'out of range · no mutation applied' };
  }
  const mutated = src.substring(0, position) + (char || '') + src.substring(position + 1);
  const lane = detectLang(language);
  if (lane === 'js' || lane === 'html') {
    const res = await run(mutated, language);
    if (!res.ok) {
      return { broke: true, valid: false, output: res.output, mutated, why: (res.output || '').substring(0, 80) || 'runtime error' };
    }
    const stillQuines = res.output.trim() === mutated.trim();
    return { broke: !stillQuines, valid: stillQuines, output: res.output, mutated, why: stillQuines ? 'ran and still prints itself' : 'prints something else' };
  }
  const broke = /\S/.test(char) || /\S/.test(src[position]);
  return { broke, valid: !broke, output: broke ? '' : mutated, mutated, why: broke ? 'would break the classic template' : 'whitespace tolerated' };
}

/**
 * Fresh mutation-game state for a source.
 */
export function newMutationState(source) {
  return { src: String(source), flags: [], brokeCount: 0, keptCount: 0 };
}

/**
 * Apply a mutation result to a state object (in place). Returns the new state.
 */
export function applyMutationResult(state, position, result) {
  const flag = result.broke ? 'broken' : 'kept';
  if (state.flags[position] !== flag) {
    if (state.flags[position] === 'broken') state.brokeCount--;
    if (state.flags[position] === 'kept')   state.keptCount--;
    state.flags[position] = flag;
    if (result.broke) state.brokeCount++;
    else state.keptCount++;
  }
  return state;
}
