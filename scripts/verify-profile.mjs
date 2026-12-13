import { readFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import path from 'node:path'
import { isDeepStrictEqual, parseArgs } from 'node:util'

const { values } = parseArgs({ options: {
  profile: { type: 'string', default: 'desktop' },
  json: { type: 'boolean' },
} })
if (!/^[a-zA-Z0-9_-]+$/.test(values.profile)) throw new Error('Invalid profile name')
const root = path.resolve(import.meta.dirname, '..')
const home = process.env.DSH_HOME || path.join(homedir(), '.dsh')
const installed = path.join(home, 'profiles', values.profile, 'node_modules', 'dsh-study')
const readManifest = async directory => JSON.parse(await readFile(path.join(directory, 'package.json'), 'utf8'))
const expected = await readManifest(root)
const problems = []
let actual
try {
  actual = await readManifest(installed)
  for (const field of ['name', 'version', 'engines', 'peerDependencies', 'exports', 'dsh']) {
    if (!isDeepStrictEqual(actual[field], expected[field])) problems.push(`package.json ${field}`)
  }
  const files = [
    expected.main, expected.exports['./client'], 'icon.svg', 'cordis.patch.yml',
    'docs/DETAIL.md', 'docs/DETAIL.zh.md', 'docs/preview.svg', 'docs/preview.zh.svg',
    ...['zh', 'en', 'de', 'es', 'fr', 'ja', 'pt', 'ru'].map(language => `locale/${language}.json`),
  ]
  for (const file of files) {
    const reference = await readFile(path.join(root, file))
    try {
      if (!reference.equals(await readFile(path.join(installed, file)))) problems.push(`${file} differs`)
    } catch (error) {
      problems.push(`${file} ${error.code}`)
    }
  }
} catch (error) {
  problems.push(error.message)
}
const result = {
  profile: values.profile, expected: expected.version, installed: actual?.version ?? null,
  ok: !problems.length, problems,
}
console.log(values.json ? JSON.stringify(result) : result)
if (!result.ok) process.exitCode = 1
