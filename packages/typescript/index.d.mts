import type { Manifest } from '@veyra-lang/veyra'
import type { BuildResult, Plugin } from 'esbuild'
export interface TSVDiagnostic {
  code: number
  reason: string
  file: string
  line: number
  column: number
  offset: number
}
export type CheckResult =
  | { ok: true; engine: 'veyra'; code: string; tokens: number; erased: number }
  | { ok: false; engine: 'veyra'; unsupported: boolean; diagnostic: TSVDiagnostic }
export interface Kernel {
  name: string
  length: number
  src: string
  bytes: number
}
export function checkSource(source: string, file?: string): CheckResult
export function tsv(): {
  check: typeof checkSource
  scan(source: string):
    | {
        ok: true
        tokens: Array<{ text: string; start: number; end: number; kind: number }>
        marks: number[]
      }
    | { ok: false; reason: string; offset: number; code: number }
  memory: number
}
export interface SkippedKernel {
  offset: number
  line: number
  reason: string
}
export function transformKernels(
  source: string,
  options?: { strict?: boolean },
): { code: string; kernels: Kernel[]; skipped: SkippedKernel[] }
export function emitModule(
  source: string,
  file?: string,
): { code: string; types: string; manifest: Manifest }
export function declarations(manifest: Manifest): string
export function safeOutput(out: string, input: string): void
export function writeTypes(input: string, options?: { node?: boolean }): string
export function projectCompiler(cwd?: string): { path: string; version: string }
export function checkProject(
  args?: string[],
  options?: { cwd?: string; stdio?: 'pipe' | 'inherit' | 'ignore' },
): { status: number; stdout: string; stderr: string; version: string }
export interface PluginOptions {
  onKernel?: (k: Kernel & { file: string }) => void
  onSkip?: (s: SkippedKernel & { file: string }) => void
  strictSubset?: boolean
}
export function plugin(options?: PluginOptions): Plugin
export function buildTS(
  file: string,
  options?: PluginOptions & {
    outfile?: string
    platform?: 'node' | 'browser'
    sourcemap?: boolean
    external?: string[]
  },
): Promise<BuildResult>
