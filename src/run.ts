/**
 * run a Thing bundle: bundle main.tsx with esbuild, import it, compile via sdk-runtime.
 */

import * as path from 'node:path'
import * as fs from 'node:fs/promises'
import * as url from 'node:url'
import * as esbuild from 'esbuild'
import { compile, serializeDoc, type Doc } from '@vibestartup/sdk-runtime'
import { createElement } from 'react'

export type RunResult = {
  doc: Doc
  serialized: ReturnType<typeof serializeDoc>
}

export async function runThing(bundleDir: string): Promise<RunResult> {
  const entry = path.join(bundleDir, 'main.tsx')
  await fs.access(entry)
  const tmp = path.join(bundleDir, '.cache.run.mjs')
  await esbuild.build({
    entryPoints: [entry],
    outfile: tmp,
    bundle: true,
    format: 'esm',
    platform: 'node',
    target: 'node20',
    jsx: 'automatic',
    sourcemap: 'inline',
    external: ['react', 'react-dom', 'react-dom/server'],
    logLevel: 'silent',
  })
  const mod = await import(url.pathToFileURL(tmp).href) as { default?: unknown; kind?: string }
  await fs.rm(tmp, { force: true })
  if (typeof mod.default !== 'function') {
    throw new Error(`main.tsx must default-export a function component`)
  }
  const Comp = mod.default as () => unknown
  const kind = (mod as { kind?: string }).kind ?? await inferKind(bundleDir)
  const doc = compile(createElement(Comp as () => never), { kind })
  return { doc, serialized: serializeDoc(doc) }
}

async function inferKind(bundleDir: string): Promise<string> {
  const parts = bundleDir.split(path.sep).filter(Boolean)
  const idx = parts.lastIndexOf('things')
  if (idx >= 0 && parts[idx + 1]) return parts[idx + 1]
  return 'unknown'
}
