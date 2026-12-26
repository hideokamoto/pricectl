import * as path from 'path';
import type * as TypeScript from 'typescript';

/**
 * Format a compiler diagnostic for the terminal as `file:line:col - error TSxxxx: message`,
 * with the file relative to `cwd`. Further messages of a chain follow on indented lines.
 */
export function formatDiagnostic(ts: typeof TypeScript, diagnostic: TypeScript.Diagnostic, cwd: string): string {
  const [first, ...rest] = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n').split('\n');
  const label = `${ts.DiagnosticCategory[diagnostic.category].toLowerCase()} TS${diagnostic.code}`;
  const message = [`${label}: ${first}`, ...rest.map((line) => `  ${line}`)].join('\n');
  if (!diagnostic.file || diagnostic.start === undefined) {
    return message;
  }
  const { line, character } = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start);
  return `${path.relative(cwd, diagnostic.file.fileName)}:${line + 1}:${character + 1} - ${message}`;
}

/**
 * The compiler options of a pricectl project, as `pricectl init` writes them to tsconfig.json.
 * The stack definition is loaded with `require` (CommonJS) by esbuild-register, so it is
 * compiled as CommonJS resolved like Node, and strictly.
 */
export const PROJECT_COMPILER_OPTIONS = {
  target: 'ES2020',
  module: 'commonjs',
  lib: ['ES2020'],
  strict: true,
  esModuleInterop: true,
  skipLibCheck: true,
  forceConsistentCasingInFileNames: true,
  resolveJsonModule: true,
  moduleResolution: 'node',
};

/** Compiler options used when the project has no tsconfig.json: those `pricectl init` writes. */
export const DEFAULT_LINT_COMPILER_OPTIONS = { ...PROJECT_COMPILER_OPTIONS, noEmit: true };

/**
 * The options `pricectl lint` checks with: the project's own (from its tsconfig.json) when it
 * has them, otherwise {@link DEFAULT_LINT_COMPILER_OPTIONS}. Nothing is ever emitted, and a project's
 * `noCheck` is overridden because `lint` exists to check.
 */
export function compilerOptionsForLint(
  ts: typeof TypeScript,
  project: TypeScript.CompilerOptions | undefined,
): TypeScript.CompilerOptions {
  // TypeScript 6 reports `moduleResolution: node` (node10), which `pricectl init` writes, as deprecated.
  const accepted = { ignoreDeprecations: '6.0' };
  if (project) {
    return { ...project, ...accepted, noEmit: true, noCheck: false };
  }
  return ts.convertCompilerOptionsFromJson({ ...DEFAULT_LINT_COMPILER_OPTIONS, ...accepted }, '').options;
}

/** What `pricectl lint` found in a stack definition. */
export interface TypeCheckResult {
  /** The tsconfig.json the definition was checked with, or undefined when the defaults were used. */
  configFile?: string;
  /** Problems found in the tsconfig.json, or else in the definition and the files it imports. */
  diagnostics: readonly TypeScript.Diagnostic[];
}

/** tsconfig.json matches no files: irrelevant, the stack definition is always checked. */
const NO_INPUTS_FOUND = 18003;

const DECLARATION_FILE = /\.d\.[cm]?ts$/;

/**
 * Type-check the stack definition at `appPath` without emitting, like `tsc --noEmit`.
 * The tsconfig.json is looked up from the definition's directory upward, as tsc does. The
 * definition and the files it imports are checked, together with the declaration files the
 * tsconfig.json includes (for ambient types); other files of the project are not.
 */
export function typeCheckApp(ts: typeof TypeScript, appPath: string): TypeCheckResult {
  const configFile = ts.findConfigFile(path.dirname(appPath), ts.sys.fileExists);
  const project = configFile ? readProject(ts, configFile) : undefined;
  if (project && project.errors.length > 0) {
    return { configFile, diagnostics: project.errors };
  }

  const program = ts.createProgram({
    rootNames: [appPath, ...(project?.fileNames.filter((file) => DECLARATION_FILE.test(file)) ?? [])],
    options: compilerOptionsForLint(ts, project?.options),
    projectReferences: project?.projectReferences,
  });
  return { configFile, diagnostics: ts.getPreEmitDiagnostics(program) };
}

function readProject(ts: typeof TypeScript, configFile: string): TypeScript.ParsedCommandLine {
  const read = ts.readConfigFile(configFile, ts.sys.readFile);
  if (read.error) {
    return { options: {}, fileNames: [], errors: [read.error] };
  }
  const parsed = ts.parseJsonConfigFileContent(read.config, ts.sys, path.dirname(configFile), undefined, configFile);
  return { ...parsed, errors: parsed.errors.filter((error) => error.code !== NO_INPUTS_FOUND) };
}
