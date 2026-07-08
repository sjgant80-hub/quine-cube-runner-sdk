// @ai-native-solutions/quine-cube-runner-sdk
// Sovereign SDK for Quine Cube Runner · programs that print themselves.
// Runs in browsers and Node. All algorithms extracted directly from the
// quine-cube-runner source (index.html).

export const VERSION = '1.0.0';

export {
  TEMPLATES, COMPOSITION, LANG_META,
  loadTemplate, listTemplates, detectLang
} from './quines.js';

export {
  run
} from './runner.js';

export {
  byteDiff, verify
} from './verify.js';

export {
  mutateDelete, mutateReplace, newMutationState, applyMutationResult
} from './mutate.js';

export {
  sliceForCube, paintCube, attachCube
} from './cube.js';
