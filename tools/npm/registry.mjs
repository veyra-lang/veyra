// Check public, unauthenticated visibility and byte identity for the exact release.
import { readFileSync as read, mkdtempSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { verify } from './fixture.mjs'

const packages = JSON.parse(read('dist/npm/manifest.json'))
const available = []
for (const item of packages) {
  const url = 'https://registry.npmjs.org/' + item.name.replace('/', '%2F') + '/' + item.version
  const res = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15000) })
  if (res.status === 404) {
    console.log(item.name, item.version, 'not public')
    continue
  }
  if (!res.ok) throw Error(item.name + ' HTTP ' + res.status)
  const { name, version, dist } = await res.json()
  if (name !== item.name || version !== item.version || dist?.integrity !== item.integrity)
    throw Error('Registry tarball does not match local release for ' + item.name)
  available.push(name + '@' + version)
  console.log(name, version, 'registry integrity matches')
}
if (available.length !== packages.length) process.exitCode = 2
else if (process.argv.includes('--install')) {
  const root = mkdtempSync(join(tmpdir(), 'veyra-registry-consumer-'))
  await verify(root, available, { post: true })
  console.log('Verified all packages from the public registry')
}
