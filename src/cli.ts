#!/usr/bin/env node
import * as path from 'node:path'
import { runThing } from './run.ts'
import { codegen } from './codegen.ts'
import { lint } from '@vibestartup/thing-lint'
import * as fs from 'node:fs/promises'

const [, , cmd, ...args] = process.argv

async function main() {
  switch (cmd) {
    case 'run': {
      const dir = path.resolve(args[0] ?? '.')
      const { serialized } = await runThing(dir)
      console.log(JSON.stringify(serialized, null, 2))
      break
    }
    case 'codegen': {
      const dir = path.resolve(args[0] ?? '.')
      await codegen(dir)
      console.log(`wrote ${path.join(dir, 'state.json')}`)
      break
    }
    case 'lint': {
      const file = path.resolve(args[0] ?? 'main.tsx')
      const src = await fs.readFile(file, 'utf8')
      const res = lint(src)
      if (!res.canonical) {
        console.log(`not canonical:`)
        for (const f of res.findings) console.log(`  ${f.line}:${f.column}  ${f.code}  ${f.message}`)
        process.exit(1)
      }
      console.log('canonical ✓')
      break
    }
    default:
      console.log('usage: vbs <run|codegen|lint> [path]')
      process.exit(1)
  }
}

main().catch((e) => { console.error(e); process.exit(1) })
