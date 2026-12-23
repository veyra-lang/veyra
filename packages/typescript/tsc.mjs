#!/usr/bin/env node
import { main } from './cli.mjs'
main(['tsc', ...process.argv.slice(2)]).catch(e => {
  console.error(e.message)
  process.exitCode = 1
})
