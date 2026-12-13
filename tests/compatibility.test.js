import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import vm from 'node:vm'
import { Context } from '@deepseek-ai/cordis'
import * as host from '../dist/host/index.js'

const read = file => readFile(new URL(`../${file}`, import.meta.url), 'utf8')
const manifest = JSON.parse(await read('package.json'))

test('DSH 0.3 host peers and lockfile share the development baseline', async () => {
  const lock = JSON.parse(await read('package-lock.json'))
  assert.equal(lock.version, manifest.version)
  for (const field of ['version', 'engines', 'devDependencies', 'peerDependencies', 'dependencies']) {
    assert.deepEqual(lock.packages[''][field], manifest[field])
  }
  assert.equal(manifest.engines.dsh, '>=0.3.0-rc.1 <0.4.0-0')
  for (const [name, range] of Object.entries(manifest.peerDependencies)) {
    assert.equal(lock.packages[`node_modules/${name}`].version, manifest.devDependencies[name])
    if (name.startsWith('@deepseek-ai/dsh-')) assert.equal(range, manifest.engines.dsh)
  }
  for (const [name, entry] of Object.entries(lock.packages)) {
    if (name.includes('node_modules/@deepseek-ai/dsh-')) assert.equal(entry.version, '0.3.0-rc.1', name)
  }
  assert.equal(manifest.peerDependencies['@deepseek-ai/cordis'], '~4.2.0')
  assert.equal(manifest.peerDependencies['@deepseek-ai/schemastery'], '~3.20.0')
  assert.equal(manifest.devDependencies.react, '19.3.1')
})

test('localized plugin details resolve to packaged previews', async () => {
  assert.ok(manifest.files.includes('docs'))
  const files = await readdir(new URL('../locale/', import.meta.url))
  assert.deepEqual(files.sort(), ['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh'].map(language => `${language}.json`))
  for (const file of files) {
    const locale = JSON.parse(await read(`locale/${file}`))
    const suffix = file === 'zh.json' ? '.zh' : ''
    assert.equal(locale.meta.detail, `docs/DETAIL${suffix}.md`)
    for (const value of [locale.meta.title, locale.meta.description, locale.panel, locale.quick, locale.bank, locale.sources, locale.mistakes]) {
      assert.ok(value.trim(), file)
    }
    const preview = `preview${suffix}.svg`
    assert.ok((await read(locale.meta.detail)).includes(`](${preview})`))
    assert.match(await read(`docs/${preview}`), /viewBox="0 0 640 300"/)
  }
})

test('Cordis mounts the built host, serves previews and releases routes and tools', async t => {
  const dataDir = await mkdtemp(path.join(tmpdir(), 'dsh-study-host-'))
  const ctx = new Context()
  const tools = new Map()
  const routes = new Map()
  ctx.provide('tools', { register(tool) {
    tools.set(tool.name, tool)
    return () => tools.delete(tool.name)
  } })
  ctx.provide('connection', { fetch: { register(route) {
    routes.set(route.path, route)
    return () => routes.delete(route.path)
  } } })
  ctx.provide('subprocess', {})
  ctx.provide('typertGateway', {})
  const fiber = ctx.plugin(host, { dataDir })
  t.after(async () => {
    await fiber.dispose()
    await rm(dataDir, { recursive: true, force: true })
    assert.equal(routes.size, 0)
    assert.equal(tools.size, 0)
  })
  await fiber.await()
  assert.equal(ctx.get('dshStudy').typertRemote.namespace, 'dshStudy')
  assert.equal(tools.size, 6)
  assert.equal(routes.size, 2)
  const file = 'exports/paper/123/试卷.pdf'
  const target = path.join(dataDir, file)
  await mkdir(path.dirname(target), { recursive: true })
  await writeFile(target, '%PDF-1.4')
  const url = `https://localhost/api/dsh-study/file?path=${encodeURIComponent(file)}`
  const route = routes.get('/api/dsh-study/file')
  const response = await route.fetch(new Request(url))
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('content-type'), 'application/pdf')
  assert.match(response.headers.get('content-disposition'), /^inline/)
  assert.equal(await response.text(), '%PDF-1.4')
  const download = await route.fetch(new Request(`${url}&download=1`, { method: 'HEAD' }))
  assert.match(download.headers.get('content-disposition'), /^attachment/)
  assert.equal(download.body, null)
  const css = await routes.get('/api/dsh-study/katex').fetch(new Request('https://localhost/api/dsh-study/katex?file=katex.min.css'))
  assert.match(await css.text(), /\/api\/dsh-study\/katex\?file=fonts\//)
})

test('built client shares React 19 and routes /study through the injected session', async () => {
  const require = createRequire(import.meta.url)
  const react = require('react')
  assert.match(react.version, /^19\./)
  let client
  let command
  let draft
  let selected
  let submitted
  const context = {
    window: { __ModuleLoader__: { load({ id, factory }) {
      assert.equal(id, manifest.name)
      client = factory(name => {
        assert.equal(name, 'react')
        return react
      })
    } } },
    document: { createElement: () => ({ dataset: {} }), head: { append() {} } },
    setTimeout: callback => callback(),
  }
  vm.runInNewContext(await read('dist/client.js'), context)
  for (const service of ['connection', 'remote', 'slots', 'sidebarRightTabs']) {
    assert.ok(client.inject.includes(service), service)
  }
  const session = { sessionId: 'study-session' }
  const scope = {
    effect: register => register(),
    get: name => name === 'commandUi' ? { register(value) { command = value } } : undefined,
    layout: { selectPanel(value) { selected = value } },
    sessions: { scope: id => id === session.sessionId ? session : undefined },
    conversation: { input: { for: target => target === session && {
      setDraft(value) { draft = value },
      submit() { submitted = draft },
    } } },
  }
  client.apply({
    effect: scope.effect,
    slots: { inject: (name, register) => register(), register() {} },
    sidebarRightTabs: { register() {} },
    inject(names, register) {
      for (const name of ['layout', 'sessions', 'conversation', 'commandUi']) assert.ok(names.includes(name))
      register(scope)
    },
  })
  assert.equal(command.name, 'study')
  assert.equal(react.isValidElement(command.icon({})), true)
  const options = await command.ui.options()
  assert.ok(options.every(option => option.group.label))
  await command.ui.onSelect(options.find(option => option.id === 'paper'), session)
  assert.match(draft, /试卷/)
  assert.equal(submitted, undefined)
  await command.ui.onSelect(options.find(option => option.id === 'sources'), session)
  assert.match(submitted, /题库/)
  await command.ui.onSelect(options.find(option => option.id === 'panel'), session)
  assert.equal(selected, 'dsh-study')
})
