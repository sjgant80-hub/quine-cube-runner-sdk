// @ai-native-solutions/quine-cube-runner-sdk · type declarations

export const VERSION: string;

// ============ quines.js ============

export type LanguageKey =
  | 'js' | 'py' | 'rb' | 'c' | 'html' | 'lisp'
  | 'minimal' | 'haiku' | 'sonnet' | 'opus';

export type Lane = 'js' | 'html' | 'simulated';

export const TEMPLATES: Record<LanguageKey, string>;

export const COMPOSITION: {
  haiku:  { level: string; desc: string };
  sonnet: { level: string; desc: string };
  opus:   { level: string; desc: string };
};

export const LANG_META: Record<LanguageKey, { runsIn: Lane; label: string }>;

export function loadTemplate(language: LanguageKey): string;
export function listTemplates(): Array<{ key: LanguageKey; label: string; runsIn: Lane; bytes: number }>;
export function detectLang(language: LanguageKey): Lane;

// ============ runner.js ============

export interface RunResult {
  ok: boolean;
  output: string;
  simulated?: boolean;
  error?: string;
}

export function run(source: string, language: LanguageKey, opts?: { timeoutMs?: number }): Promise<RunResult>;

// ============ verify.js ============

export type DiffRow = { t: 'same' | 'add' | 'del'; v: string };

export interface VerifyResult {
  identical: boolean;
  diff: DiffRow[];
  sourceBytes: number;
  outputBytes: number;
  matchedLines: number;
  totalLines: number;
}

export function byteDiff(a: string, b: string): DiffRow[];
export function verify(source: string, output: string): VerifyResult;

// ============ mutate.js ============

export interface MutationResult {
  broke: boolean;
  valid: boolean;
  output: string;
  mutated: string;
  why: string;
}

export interface MutationState {
  src: string;
  flags: Array<'broken' | 'kept' | undefined>;
  brokeCount: number;
  keptCount: number;
}

export function mutateDelete(source: string, position: number, language: LanguageKey): Promise<MutationResult>;
export function mutateReplace(source: string, position: number, char: string, language: LanguageKey): Promise<MutationResult>;
export function newMutationState(source: string): MutationState;
export function applyMutationResult(state: MutationState, position: number, result: MutationResult): MutationState;

// ============ cube.js ============

export interface CubeSlice {
  face: number;
  label: string;
  text: string;
  transform: string;
}

export function sliceForCube(source: string, opts?: { maxCharsPerFace?: number }): CubeSlice[];
export function paintCube(cubeEl: HTMLElement, source: string): void;
export function attachCube(container: HTMLElement, source: string): {
  cubeEl: HTMLElement;
  repaint: (src: string) => void;
  pause: () => void;
  resume: () => void;
};
