import * as fs from 'node:fs/promises'
import * as path from 'node:path'
import { runThing } from './run.ts'

/** codegen: run a Thing, write state.json alongside main.tsx. */
export async function codegen(bundleDir: string): Promise<void> {
  const { serialized } = await runThing(bundleDir)
  const out = path.join(bundleDir, 'state.json')
  await fs.writeFile(out, JSON.stringify(serialized, null, 2), 'utf8')
}
