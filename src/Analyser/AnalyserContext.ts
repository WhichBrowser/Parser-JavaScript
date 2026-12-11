import Main = require('../model/Main');
import type EngineType = require('../constants/engineType');
import type Feature = require('../constants/feature');

/**
 * Shared shape of the `this` context every Analyser tree `static` method is invoked with, via
 * `SomeClass.method.call(this, ua)` — confirmed empirically by tracing the call chain from
 * `Useragent.js` (constructs `this.data`/`this.options`, then `.call(this, header)`s into every
 * leaf detector). `headers` is deliberately not part of this — that only exists on Header.js's own,
 * separate `this` a level up the call chain, never passed down into this subtree.
 *
 * Type-only file: must use `export interface`/`import { X }`, not `export = X`. This file has zero
 * runtime code (interfaces are fully erased), and `tsx` (esbuild) transpiles file-by-file without
 * cross-file type info — `export = X` for a type-only `X` looks, to a single-file transpiler, like
 * exporting a real runtime value, and fails at runtime with "X is not defined" since nothing was
 * ever actually emitted for it. `export interface`/`import { X }` is correctly recognized as
 * type-only by both tsc and esbuild without needing whole-program analysis.
 */
export interface AnalyserContext {
  data: Main;
  options: AnalyserOptions;
}

/**
 * Header.js and Camouflage.js are invoked one level up the call chain from the rest of the
 * Analyser tree - directly `.call(this)`'d from `Analyser.analyse()` (see src/Analyser.js) - so
 * their `this` additionally carries the raw `headers` object neither of them passes further down.
 */
export interface AnalyserRootContext extends AnalyserContext {
  headers: Record<string, string>;
}

export interface AnalyserOptions {
  detectBots?: boolean;
  engine?: EngineType;
  features?: Feature;
  useragent?: string;
  /**
   * cache/cacheExpires/cacheCheckInterval flow through this same options object all the way from
   * Parser.analyse() to Cache.analyseWithCache() - not read anywhere in the Analyser tree itself.
   */
  cache?: string;
  cacheExpires?: number;
  cacheCheckInterval?: number;
  [key: string]: unknown;
}
