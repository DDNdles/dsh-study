import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { createDatabase, getQuestion } from '../src/host/db.js'
import { FeedbackService } from '../src/host/feedback.js'
import { LatexEnvService } from '../src/host/latex-env.js'
import { MistakeService, scheduleReview } from '../src/host/mistakes.js'
import { PaperService } from '../src/host/papers.js'
import { ProgressService } from '../src/host/progress.js'
import { cleanSectionTitle, RenderService } from '../src/host/render.js'
import { SourceService } from '../src/host/sources.js'
import { serializeError } from '../src/host/errors.js'
import { browseQuestions, materializeDeliverables, questionDetails, registerTools, searchQuestions } from '../src/host/tools.js'
import { assertManifest, assertQuestion } from '../src/host/validation.js'

const projectRoot = path.resolve(import.meta.dirname, '..')

function hash(value) {
  return createHash('sha256').update(value).digest('hex')
}

function question(id, stem = 'Compute the limit.') {
  return {
    id,
    course_code: 'MATH1006',
    schema_version: '1.0',
    type: 'solve',
    stem: {
      md: `${stem} $\\lim_{x\\to 0} x^2$`,
      figures: [{ id: `${id}-fig`, path: 'assets/diagram.png', alt: 'A simple diagram', sha256: hash(Buffer.from('study-image')) }],
    },
    options: [],
    answer: { md: '$0$', figures: [], origin: 'official', origin_detail: 'Official key' },
    solution: { md: 'By continuity, the limit is $0$.', steps: ['Substitute $x=0$.'], figures: [] },
    tags: { kp_ids: ['limit'], keywords: ['limit', 'calculus'], difficulty: 2 },
    source: {
      kind: 'exam_paper', batch: 'final-2024', ref: '2024 final', year: 2024,
      term: 'fall', exam_kind: 'final', url: null, rights: 'original',
    },
    quality: {
      quarantined: false, quarantine_reason: null, confidence: 0.95, note: null, overlap_hint: null,
    },
  }
}

async function makeBank(root, { sourceId = 'bank-a', questions = [question('MATH1006-q1')] } = {}) {
  const courseRoot = path.join(root, 'courses', 'MATH1006')
  await fs.mkdir(path.join(courseRoot, 'assets'), { recursive: true })
  const taxonomy = {
    schema_version: '1.0',
    course_code: 'MATH1006',
    nodes: [
      { id: 'calculus', parent_id: null, level: 1, name: 'Calculus', chapter_ref: null },
      { id: 'limit', parent_id: 'calculus', level: 2, name: 'Limits', chapter_ref: null },
    ],
  }
  const taxonomyBytes = Buffer.from(JSON.stringify(taxonomy))
  const questionBytes = Buffer.from(`${questions.map(item => JSON.stringify(item)).join('\n')}\n`)
  const byOrigin = { official: 0, community: 0, ai: 0 }
  const byType = {}
  const byDifficulty = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  const batches = new Map()
  for (const item of questions) {
    byOrigin[item.answer.origin] += 1
    byType[item.type] = (byType[item.type] ?? 0) + 1
    byDifficulty[item.tags.difficulty] += 1
    const batch = batches.get(item.source.batch) ?? {
      id: item.source.batch,
      count: 0,
      rights: item.source.rights,
      description: item.source.ref,
    }
    batch.count += 1
    batches.set(item.source.batch, batch)
  }
  const meta = {
    schema_version: '1.0',
    code: 'MATH1006',
    name: 'Calculus',
    name_en: 'Calculus',
    department: 'Math',
    category: 'undergraduate',
    description: 'Calculus course',
    stats: {
      total: questions.length,
      quarantined: questions.filter(item => item.quality.quarantined).length,
      taxonomy_nodes: taxonomy.nodes.length,
      by_origin: byOrigin,
      by_type: byType,
      by_difficulty: byDifficulty,
      exam_years: [...new Set(questions.map(item => item.source.year).filter(Number.isInteger))].sort(),
    },
    batches: [...batches.values()],
    known_notes: [],
    files: { questions: 'courses/MATH1006/questions.jsonl', taxonomy: 'courses/MATH1006/taxonomy.json' },
    sha256: { questions: hash(questionBytes), taxonomy: hash(taxonomyBytes) },
  }
  const metaBytes = Buffer.from(JSON.stringify(meta))
  const imageBytes = Buffer.from('study-image')
  await Promise.all([
    fs.writeFile(path.join(courseRoot, 'meta.json'), metaBytes),
    fs.writeFile(path.join(courseRoot, 'taxonomy.json'), taxonomyBytes),
    fs.writeFile(path.join(courseRoot, 'questions.jsonl'), questionBytes),
    fs.writeFile(path.join(courseRoot, 'assets', 'diagram.png'), imageBytes),
  ])
  const manifest = {
    name: sourceId,
    schema_version: '1.0',
    data_version: '2026-11-21',
    updated_at: '2026-11-21',
    repository: sourceId,
    asset_base_url: null,
    license: { code_and_schema: 'MIT', question_content: 'original' },
    stats: {
      courses: 1, questions: questions.length, quarantined: 0,
      by_origin: { official: questions.length, community: 0, ai: 0 },
    },
    courses: [{
      code: 'MATH1006', name: 'Calculus', name_en: 'Calculus',
      department: 'Math', category: 'undergraduate',
      total: questions.length, quarantined: 0,
      by_origin: { official: questions.length, community: 0, ai: 0 },
      exam_years: [2024],
      paths: {
        meta: 'courses/MATH1006/meta.json',
        taxonomy: 'courses/MATH1006/taxonomy.json',
        questions: 'courses/MATH1006/questions.jsonl',
      },
      sha256: { meta: hash(metaBytes), taxonomy: hash(taxonomyBytes), questions: hash(questionBytes) },
    }],
  }
  await fs.writeFile(path.join(root, 'manifest.json'), JSON.stringify(manifest))
  return manifest
}

async function setup(t) {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-study-test-'))
  const db = createDatabase(directory)
  const sources = new SourceService({ db, dataDir: directory })
  await sources.initialize()
  t.after(async () => {
    db.close()
    await fs.rm(directory, { recursive: true, force: true })
  })
  return { directory, db, sources }
}

test('local source sync verifies schemas, hashes, FTS, assets, and source namespaces', async t => {
  const { directory, db, sources } = await setup(t)
  const firstRoot = path.join(directory, 'source-a')
  await makeBank(firstRoot, { questions: [question('MATH1006-q1'), question('MATH1006-q2', 'Evaluate this limit.')] })
  await sources.add({ source_id: 'bank-a', transport: 'local-dir', location: firstRoot })
  const installed = await sources.sync('bank-a', ['MATH1006'])
  assert.equal(installed[0].sha256_verified, true)
  assert.equal(db.prepare('SELECT count(*) AS value FROM questions WHERE source_id=?').get('bank-a').value, 2)
  assert.equal(db.prepare('SELECT count(*) AS value FROM questions_fts WHERE source_id=?').get('bank-a').value, 2)
  assert.equal(await fs.readFile(path.join(directory, 'cache', 'bank-a', 'courses', 'MATH1006', 'assets', 'diagram.png'), 'utf8'), 'study-image')

  const secondRoot = path.join(directory, 'source-b')
  await makeBank(secondRoot, { sourceId: 'bank-b', questions: [question('MATH1006-q1', 'A second source.') ] })
  await sources.add({ source_id: 'bank-b', transport: 'local-dir', location: secondRoot })
  await sources.sync('bank-b', ['MATH1006'])
  assert.equal(db.prepare('SELECT count(*) AS value FROM questions WHERE id=?').get('MATH1006-q1').value, 2)

  const papers = new PaperService({ db })
  const matches = searchQuestions(db, papers, { query: 'limit', source_ids: ['bank-a'], limit: 10 })
  assert.equal(matches.length, 2)
  assert.equal(questionDetails(db, { dataDir: directory }, { source_id: 'bank-a', question_id: 'MATH1006-q1' })
    .figure_urls[0].url, `/api/dsh-study/file?path=${encodeURIComponent('cache/bank-a/MATH1006/assets/diagram.png')}`)
  assert.deepEqual(assertQuestion(getQuestion(db, 'bank-a', 'MATH1006-q1')).tags.kp_ids, ['limit'])
})

test('a hash mismatch rejects a course before replacing installed data', async t => {
  const { directory, db, sources } = await setup(t)
  const sourceRoot = path.join(directory, 'tampered')
  const manifest = await makeBank(sourceRoot)
  await sources.add({ source_id: 'tampered', transport: 'local-dir', location: sourceRoot })
  await sources.sync('tampered', ['MATH1006'])
  const prior = getQuestion(db, 'tampered', 'MATH1006-q1')
  const changed = question('MATH1006-q2')
  await fs.writeFile(path.join(sourceRoot, 'courses', 'MATH1006', 'questions.jsonl'), `${JSON.stringify(changed)}\n`)
  await fs.writeFile(path.join(sourceRoot, 'manifest.json'), JSON.stringify(manifest))
  await assert.rejects(sources.sync('tampered', ['MATH1006']), /SHA-256 mismatch/)
  assert.deepEqual(getQuestion(db, 'tampered', 'MATH1006-q1'), prior)
  assert.equal(getQuestion(db, 'tampered', 'MATH1006-q2'), null)
})

test('mistake drafts stay staged until commit and produce a hashed personal manifest', async t => {
  const { directory, db, sources } = await setup(t)
  const sourceRoot = path.join(directory, 'bank')
  await makeBank(sourceRoot)
  await sources.add({ source_id: 'bank-a', transport: 'local-dir', location: sourceRoot })
  await sources.sync('bank-a', ['MATH1006'])
  const mistakes = new MistakeService({ db, dataDir: directory })
  const draft = mistakes.draft({
    question: question('MATH1006-draft'),
    error_tags: ['计算'],
    wrong_attempt_md: 'Wrong sign',
    reflection_md: 'Check the sign before substituting.',
  })
  const personalRoot = path.join(directory, 'personal')
  await assert.rejects(fs.stat(path.join(personalRoot, 'manifest.json')), { code: 'ENOENT' })
  await assert.rejects(fs.stat(path.join(personalRoot, 'courses', 'MATH1006')), { code: 'ENOENT' })
  assert.equal(mistakes.listDrafts().length, 1)

  const committed = await mistakes.commit(draft.draft_id)
  const personalManifest = JSON.parse(await fs.readFile(path.join(personalRoot, 'manifest.json'), 'utf8'))
  assertManifest(personalManifest)
  const course = personalManifest.courses[0]
  const personalMeta = JSON.parse(await fs.readFile(path.join(personalRoot, course.paths.meta), 'utf8'))
  assert.equal(personalMeta.schema_version, '1.0')
  assert.equal(personalMeta.stats.total, 1)
  assert.equal(personalMeta.stats.taxonomy_nodes, 1)
  assert.deepEqual(personalMeta.files, {
    questions: course.paths.questions,
    taxonomy: course.paths.taxonomy,
  })
  for (const field of ['meta', 'taxonomy', 'questions']) {
    const bytes = await fs.readFile(path.join(personalRoot, course.paths[field]))
    assert.equal(hash(bytes), course.sha256[field])
  }
  assert.equal(personalMeta.sha256.questions,
    hash(await fs.readFile(path.join(personalRoot, personalMeta.files.questions))))
  assert.equal(personalMeta.sha256.taxonomy,
    hash(await fs.readFile(path.join(personalRoot, personalMeta.files.taxonomy))))
  assert.equal(committed.source_id, 'local-personal')
  assert.equal(getQuestion(db, 'local-personal', committed.question_id).source.batch, 'personal_mistakes')
  assert.equal(mistakes.list({ source_id: 'local-personal' }).length, 1)
  assert.equal(mistakes.dismissDraft(draft.draft_id), false)
})

test('marking repeats increments counts; SM-2 transitions and snapshots persist', async t => {
  const { directory, db, sources } = await setup(t)
  const sourceRoot = path.join(directory, 'bank')
  await makeBank(sourceRoot)
  await sources.add({ source_id: 'bank-a', transport: 'local-dir', location: sourceRoot })
  await sources.sync('bank-a', ['MATH1006'])
  const mistakes = new MistakeService({ db, dataDir: directory })
  const first = mistakes.mark({ source_id: 'bank-a', question_id: 'MATH1006-q1', error_tags: ['粗心'] })
  const second = mistakes.mark({ source_id: 'bank-a', question_id: 'MATH1006-q1', error_tags: ['概念'] })
  assert.equal(second.mistake_id, first.mistake_id)
  assert.equal(second.wrong_count, 2)
  assert.equal(second.interval_days, 1)
  assert.deepEqual(scheduleReview({ review_count: 1, ease_factor: 2.5, interval_days: 1 }, 'good'),
    { status: 'mastered', ease_factor: 2.5, interval_days: 3 })
  mistakes.review({ mistake_id: first.mistake_id, rating: 'again' })
  db.prepare('DELETE FROM questions WHERE source_id=? AND id=?').run('bank-a', 'MATH1006-q1')
  const snapshot = mistakes.list()[0]
  assert.equal(snapshot.question.id, 'MATH1006-q1')
  assert.equal(snapshot.status, 'unmastered')
})

test('paper assembly honors filters, deterministic seeds, edits, gaps, and AI gates', async t => {
  const { directory, db, sources } = await setup(t)
  const sourceRoot = path.join(directory, 'bank')
  await makeBank(sourceRoot, { questions: [
    question('MATH1006-q1', 'Compute one limit.'),
    question('MATH1006-q2', 'Compute another limit.'),
  ] })
  await sources.add({ source_id: 'bank-a', transport: 'local-dir', location: sourceRoot })
  await sources.sync('bank-a', ['MATH1006'])
  const papers = new PaperService({ db })
  const request = {
    mode: 'exam', title: 'Practice', source_ids: ['bank-a'], course_codes: ['MATH1006'],
    kp_ids: ['calculus'], count: 3, seed: 42,
  }
  const first = papers.assemble(request)
  const second = papers.assemble(request)
  assert.deepEqual(first.items.map(item => item.question.id), second.items.map(item => item.question.id))
  assert.equal(first.gaps[0].missing, 1)
  const before = papers.get(first.paper_id)
  const edited = papers.updateItems(first.paper_id, [
    { seq: before.items[1].seq, score: 12 },
    { seq: before.items[0].seq, score: 8 },
  ])
  assert.equal(edited.items[0].score, 12)
  const variant = structuredClone(first.items[0].question)
  assert.throws(() => papers.proposeVariant({ paper_id: first.paper_id, question: variant }, {
    allow_ai_variants: true,
  }), /both the global setting/)
  const allowed = new PaperService({ db, allowAiVariants: true })
  const draft = allowed.proposeVariant({ paper_id: first.paper_id, question: variant }, { allow_ai_variants: true })
  assert.equal(draft.question.answer.origin, 'ai')
  assert.equal(draft.question.source.batch, 'ai_variant')
  assert.equal(allowed.confirmVariant(draft.draft_id).question.id, variant.id)
})

function createSubprocessService() {
  return {
    async resolveExecutable(command) {
      return command
    },
    spawn(spec) {
      const [command, ...args] = spec.argv
      const child = spawn(command, args, {
        cwd: spec.cwd,
        stdio: ['ignore', 'pipe', 'pipe'],
        signal: spec.signal,
      })
      const done = new Promise((resolve, reject) => {
        child.once('error', reject)
        child.once('close', (exitCode, signal) => resolve({ exitCode, signal }))
      })
      return { stdout: child.stdout, stderr: child.stderr, done, terminate: () => child.kill() }
    },
  }
}

test('PDF templates compile both styles and PPTX exports rasterized slides', async t => {
  const { directory, db, sources } = await setup(t)
  const sourceRoot = path.join(directory, 'bank')
  await makeBank(sourceRoot)
  await sources.add({ source_id: 'bank-a', transport: 'local-dir', location: sourceRoot })
  await sources.sync('bank-a', ['MATH1006'])
  const papers = new PaperService({ db })
  const paper = papers.assemble({
    title: 'Calculus review', mode: 'exam', source_ids: ['bank-a'],
    course_codes: ['MATH1006'], count: 1, seed: 1,
  })
  const render = new RenderService({
    db, dataDir: directory, subprocess: createSubprocessService(), bundleRoot: projectRoot,
  })
  const inline = await render.render({
    paper_id: paper.paper_id, format: 'pdf', template_id: 'ustc-exam', mode: 'inline-solution',
    options: { schoolTerm: '2026-2027 第一学期', examDate: '2026-11-21', examForm: '闭卷' },
  })
  assert.equal(inline.status, 'ok', inline.log)
  assert.ok((await fs.stat(path.join(directory, inline.artifacts.inlinePdf))).size > 1000)
  const ustcSplit = await render.render({
    paper_id: paper.paper_id, format: 'pdf', template_id: 'ustc-exam', mode: 'split',
  })
  assert.equal(ustcSplit.status, 'ok', ustcSplit.log)
  assert.ok((await fs.stat(path.join(directory, ustcSplit.artifacts.questionPdf))).size > 1000)
  assert.ok((await fs.stat(path.join(directory, ustcSplit.artifacts.answerPdf))).size > 1000)
  const gaokao = await render.render({
    paper_id: paper.paper_id, format: 'pdf', template_id: 'gaokao', mode: 'split',
  })
  assert.equal(gaokao.status, 'ok', gaokao.log)
  assert.ok((await fs.stat(path.join(directory, gaokao.artifacts.questionPdf))).size > 1000)
  assert.ok((await fs.stat(path.join(directory, gaokao.artifacts.answerPdf))).size > 1000)
  const gaokaoInline = await render.render({
    paper_id: paper.paper_id, format: 'pdf', template_id: 'gaokao', mode: 'inline-solution',
  })
  assert.equal(gaokaoInline.status, 'ok', gaokaoInline.log)
  assert.ok((await fs.stat(path.join(directory, gaokaoInline.artifacts.inlinePdf))).size > 1000)

  const customRoot = path.join(directory, 'templates', 'pdf', 'custom-review')
  await fs.mkdir(customRoot, { recursive: true })
  await fs.writeFile(path.join(customRoot, 'template.json'), JSON.stringify({
    id: 'custom-review', kind: 'pdf', name: 'Custom Review', engine: 'xelatex',
    entry: './template.tex', supportsModes: ['inline-solution', 'split'],
  }))
  await fs.writeFile(path.join(customRoot, 'template.tex'), '{{document}}')
  assert.ok((await render.templates()).some(template => template.id === 'custom-review' && template.source === 'custom'))
  const custom = await render.render({
    paper_id: paper.paper_id, format: 'pdf', template_id: 'custom-review', mode: 'inline-solution',
  })
  assert.equal(custom.status, 'ok', custom.log)
  assert.ok((await fs.stat(path.join(directory, custom.artifacts.inlinePdf))).size > 1000)

  const fallback = new RenderService({
    db, dataDir: directory, xelatexBin: 'dsh-study-missing-xelatex',
    subprocess: createSubprocessService(), bundleRoot: projectRoot,
  })
  const degraded = await fallback.render({
    paper_id: paper.paper_id, format: 'pdf', template_id: 'ustc-exam', mode: 'inline-solution',
  })
  assert.equal(degraded.status, 'degraded')
  assert.ok(degraded.artifacts.inlineTexPath)
  assert.ok((await fs.stat(path.join(directory, degraded.artifacts.html))).size > 1000)

  const ppt = await render.render({
    paper_id: paper.paper_id, format: 'ppt', template_id: 'review-classic',
  })
  assert.equal(ppt.status, 'ok')
  const manifest = JSON.parse(await fs.readFile(path.join(directory, ppt.artifacts.slidesManifest), 'utf8'))
  assert.equal(manifest.slides.length, 3)
  for (const slide of manifest.slides) {
    const image = await fs.readFile(path.join(directory, slide.thumbnail_path))
    assert.deepEqual([...image.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10])
  }
})

test('dual-channel helpers: taxonomy list, custom basket paper, comments, and combined split PDF', async t => {
  const { directory, db, sources } = await setup(t)
  const sourceRoot = path.join(directory, 'bank')
  await makeBank(sourceRoot, {
    questions: [
      question('MATH1006-q1', '求极限并验证 $|f(x)| > \\dfrac{\\pi}{4}$ 且 $4M \\geqslant \\pi$。'),
      question('MATH1006-q2', '求积分并判断 $n \\leqslant 10$ 时的收敛性。'),
    ],
  })
  await sources.add({ name: '本地测试源', transport: 'local-dir', location: sourceRoot })
  const added = sources.list().find(item => item.transport === 'local-dir')
  assert.ok(added?.source_id)
  await sources.sync(added.source_id, ['MATH1006'])

  const papers = new PaperService({ db })
  const tax = papers.taxonomyList(['MATH1006'])
  assert.equal(tax.length, 2)
  assert.ok(tax.some(node => node.kp_id === 'limit'))

  const custom = papers.assembleFromKeys({
    title: '《数学分析》自选测试卷',
    items: [
      { source_id: added.source_id, question_id: 'MATH1006-q1', score: 12 },
      { source_id: added.source_id, question_id: 'MATH1006-q2', score: 8 },
    ],
  })
  const commented = papers.updateComments(custom.paper_id, [
    { seq: 1, comment_md: '注意分母等价无穷小替换条件。' },
  ])
  assert.equal(commented.items[0].comment_md, '注意分母等价无穷小替换条件。')

  const render = new RenderService({
    db, dataDir: directory, subprocess: createSubprocessService(), bundleRoot: projectRoot,
  })
  const combined = await render.render({
    paper_id: custom.paper_id, format: 'pdf', template_id: 'ustc-exam', mode: 'split',
    options: { splitLayout: 'combined' },
  })
  assert.equal(combined.status, 'ok', combined.log)
  assert.ok((await fs.stat(path.join(directory, combined.artifacts.inlinePdf))).size > 1000)

  const ppt = await render.render({
    paper_id: custom.paper_id, format: 'ppt', template_id: 'review-classic',
  })
  assert.equal(ppt.status, 'ok')
  const manifest = JSON.parse(await fs.readFile(path.join(directory, ppt.artifacts.slidesManifest), 'utf8'))
  assert.ok(manifest.slides.length >= 5)
})

test('bundled examples/sample-bank imports cleanly with schema and SHA-256 verification', async t => {
  const { db, sources } = await setup(t)
  const sampleDir = path.join(projectRoot, 'examples', 'sample-bank')
  await sources.add({ source_id: 'sample-bank', transport: 'local-dir', location: sampleDir })
  const installed = await sources.sync('sample-bank', ['DEMO101'])
  assert.equal(installed.length, 1)
  assert.equal(installed[0].sha256_verified, true)
  assert.equal(db.prepare('SELECT count(*) AS value FROM questions WHERE source_id=?').get('sample-bank').value, 3)

  const papers = new PaperService({ db })
  const tax = papers.taxonomyList(['DEMO101'])
  assert.equal(tax.length, 5)
  const found = searchQuestions(db, papers, { source_ids: ['sample-bank'], course_codes: ['DEMO101'], limit: 10 })
  assert.equal(found.length, 3)
})

test('LatexEnvService detects managed TinyTeX when PATH lacks xelatex and respects custom missing bin', async t => {
  const { directory } = await setup(t)
  const noPathSubprocess = {
    async resolveExecutable() {
      throw new Error('not found in PATH')
    },
  }
  const envSvc = new LatexEnvService({ dataDir: directory, subprocess: noPathSubprocess })

  // Custom missing binary must stay unavailable (preserves degraded fallback)
  const missingCustom = await envSvc.detect('dsh-study-missing-xelatex')
  assert.equal(missingCustom.available, false)

  // Simulated managed TinyTeX binary inside <dataDir>/runtime/TinyTeX/bin/<arch>/
  const exeName = process.platform === 'win32' ? 'xelatex.exe' : 'xelatex'
  const archDir = process.platform === 'win32' ? 'windows' : 'x86_64-linux'
  const managedBin = path.join(directory, 'runtime', 'TinyTeX', 'bin', archDir, exeName)
  await fs.mkdir(path.dirname(managedBin), { recursive: true })
  await fs.writeFile(managedBin, 'stub')
  if (process.platform !== 'win32') await fs.chmod(managedBin, 0o755)

  const foundManaged = await envSvc.detect('xelatex')
  assert.equal(foundManaged.available, true)
  assert.equal(foundManaged.source, 'managed')
  assert.equal(foundManaged.executable, managedBin)

  // Explicit absolute path detection
  const foundExplicit = await envSvc.detect(managedBin)
  assert.equal(foundExplicit.available, true)
  assert.equal(foundExplicit.source, 'configured')
  assert.equal(foundExplicit.executable, managedBin)
})

test('SourceService.list auto-detects identical courses installed via another source', async t => {
  const { directory, sources } = await setup(t)
  const bankDir = path.join(directory, 'shared-bank')
  await makeBank(bankDir, { questions: [question('MATH1006-q1')] })

  await sources.add({ source_id: 'mirror-a', name: '源 A', transport: 'local-dir', location: bankDir })
  await sources.add({ source_id: 'mirror-b', name: '源 B', transport: 'local-dir', location: bankDir })
  await sources.sync('mirror-a', ['MATH1006'])

  const rows = sources.list()
  const rowA = rows.find(r => r.source_id === 'mirror-a' && r.course_code === 'MATH1006')
  const rowB = rows.find(r => r.source_id === 'mirror-b' && r.course_code === 'MATH1006')
  assert.equal(rowA.installed, 1)
  assert.equal(rowA.installed_elsewhere, false)
  assert.equal(rowB.installed, 0)
  assert.equal(rowB.installed_elsewhere, true)
  assert.equal(rowB.installed_via_source_id, 'mirror-a')
  assert.equal(rowB.installed_via_source_name, '源 A')
  assert.equal(rowB.update_available, false)
})

test('searchQuestions supports Chinese substrings, LaTeX fragments, and taxonomy names', async t => {
  const { directory, db, sources } = await setup(t)
  const bankDir = path.join(directory, 'zh-search-bank')
  await makeBank(bankDir, {
    questions: [
      question('MATH1006-zh1', '利用洛必达法则求极限 $\\dfrac{\\sin x}{x}$。'),
      question('MATH1006-zh2', '判断级数在 $n \\leqslant 10$ 时的收敛性。'),
    ],
  })
  await sources.add({ source_id: 'zh-bank', transport: 'local-dir', location: bankDir })
  await sources.sync('zh-bank', ['MATH1006'])

  const papers = new PaperService({ db })
  const byZh = searchQuestions(db, papers, { query: '洛必达 极限', limit: 10 })
  assert.equal(byZh.length, 1)
  assert.equal(byZh[0].id, 'MATH1006-zh1')

  const byLatex = searchQuestions(db, papers, { query: '\\sin x', limit: 10 })
  assert.equal(byLatex.length, 1)
  assert.equal(byLatex[0].id, 'MATH1006-zh1')

  const byKpName = searchQuestions(db, papers, { query: 'Limits', limit: 10 })
  assert.equal(byKpName.length, 2)
})

test('FeedbackService persists feedback, builds GitLab/GitHub pre-filled links, and supports optional webhook', async t => {
  const { directory, db, sources } = await setup(t)
  const bankDir = path.join(directory, 'fb-bank')
  const manifest = await makeBank(bankDir, { questions: [question('MATH1006-fb1', '题干有笔误')] })
  manifest.repository = 'DDNdles/USTC-Question-Bank'
  manifest.feedback_endpoint = 'https://feedback.example.test/hook'
  await fs.writeFile(path.join(bankDir, 'manifest.json'), JSON.stringify(manifest))

  await sources.add({ source_id: 'fb-bank', name: '测试反馈题库', transport: 'local-dir', location: bankDir })
  await sources.sync('fb-bank', ['MATH1006'])

  let receivedPayload = null
  const mockFetch = async (url, init) => {
    receivedPayload = { url, body: JSON.parse(init.body) }
    return new Response(JSON.stringify({ ok: true, issue_url: 'https://git.ustc.edu.cn/zzl_stella05/USTC-Question-Bank/-/issues/1' }), { status: 201 })
  }

  const feedback = new FeedbackService({ db, fetchImpl: mockFetch })
  const res = await feedback.submit({
    source_id: 'fb-bank',
    question_id: 'MATH1006-fb1',
    categories: ['题干错误', '图片被截断'],
    detail: '右侧公式被裁掉了一半',
  })

  assert.equal(res.delivery_status, 'delivered')
  assert.equal(res.delivered_issue_url, 'https://git.ustc.edu.cn/zzl_stella05/USTC-Question-Bank/-/issues/1')
  assert.equal(receivedPayload.url, 'https://feedback.example.test/hook')
  assert.equal(receivedPayload.body.question_id, 'MATH1006-fb1')
  assert.deepEqual(receivedPayload.body.categories, ['stem_error', 'image_cropped'])
  assert.ok(res.issue_channels.some(ch => ch.id === 'github' && ch.url.includes('DDNdles/USTC-Question-Bank/issues/new')))
  assert.equal(feedback.list().length, 1)
  assert.equal(feedback.list()[0].question_id, 'MATH1006-fb1')
})

test('materializeDeliverables copies clean Chinese-named PDFs into workspace without overwriting', async t => {
  const { directory } = await setup(t)
  const relPdf = 'exports/p1/e1/inline.pdf'
  const srcAbs = path.join(directory, ...relPdf.split('/'))
  await fs.mkdir(path.dirname(srcAbs), { recursive: true })
  await fs.writeFile(srcAbs, Buffer.from('%PDF-1.4 test content'))

  const workspaceDir = path.join(directory, 'user-workspace')
  const first = await materializeDeliverables({
    rendered: { format: 'pdf', artifacts: { inlinePdf: relPdf } },
    paperTitle: '《数学分析》: 期中/模拟卷',
    dataDir: directory,
    workspaceCwd: workspaceDir,
  })
  assert.equal(first.length, 1)
  assert.equal(first[0].fileName, '《数学分析》 期中模拟卷.pdf')
  assert.equal(first[0].relativePath, '《数学分析》 期中模拟卷.pdf')
  assert.equal((await fs.readFile(first[0].presentPath, 'utf8')), '%PDF-1.4 test content')

  // Second export with same title creates -2 instead of overwriting existing file
  const second = await materializeDeliverables({
    rendered: { format: 'pdf', artifacts: { inlinePdf: relPdf } },
    paperTitle: '《数学分析》: 期中/模拟卷',
    dataDir: directory,
    workspaceCwd: workspaceDir,
  })
  assert.equal(second[0].fileName, '《数学分析》 期中模拟卷-2.pdf')
})

test('cleanSectionTitle strips redundant numbering and score annotations while keeping real subtitles', () => {
  assert.equal(cleanSectionTitle('一、填空题（每题 5 分，共 20 分）', 'blank'), '填空题')
  assert.equal(cleanSectionTitle('二. 计算与解答题 (共30分, 每小题10分)', 'solve'), '计算与解答题')
  assert.equal(cleanSectionTitle('第一部分：单项选择题（共 4 小题，每题 5 分）', 'single'), '单项选择题')
  assert.equal(cleanSectionTitle('微积分（极限与连续）', 'solve'), '微积分（极限与连续）')
})

test('registerTools exposes exactly 6 simplified study_* tools without confirmation gates and serializes errors cleanly', async t => {
  const { directory, db, sources } = await setup(t)
  const sourceRoot = path.join(directory, 'bank-tools')
  await makeBank(sourceRoot)
  await sources.add({ source_id: 'bank-a', transport: 'local-dir', location: sourceRoot })
  await sources.sync('bank-a', ['MATH1006'])

  const mistakes = new MistakeService({ db, dataDir: directory })
  const feedback = new FeedbackService({ db })
  const papers = new PaperService({ db })
  const latexEnv = new LatexEnvService({ dataDir: directory, subprocess: createSubprocessService() })
  const render = new RenderService({ db, dataDir: directory, subprocess: createSubprocessService(), bundleRoot: projectRoot, latexEnv })
  const config = { dataDir: directory, xelatexBin: 'xelatex', defaultPdfTemplate: 'ustc-exam', defaultPdfMode: 'inline-solution', defaultPptTemplate: 'review-classic', mirrorBaseUrl: '' }

  const registered = new Map()
  const mockCtx = {
    effect: fn => fn(),
    tools: {
      register: def => {
        registered.set(def.name, def)
        return () => registered.delete(def.name)
      },
    },
  }
  registerTools(mockCtx, { db, sources, mistakes, feedback, papers, render, latexEnv, config })

  assert.deepEqual([...registered.keys()].sort(), [
    'study_bank', 'study_export', 'study_feedback', 'study_mistake', 'study_paper', 'study_search',
  ])

  const statusRes = await registered.get('study_bank').execute({ action: 'status', course_codes: ['MATH1006'] })
  assert.equal(statusRes.ok, true)
  assert.ok(Array.isArray(statusRes.data.sources))
  assert.ok(Array.isArray(statusRes.data.templates))
  assert.ok(Array.isArray(statusRes.data.taxonomy))

  // One-step mistake add without draft/regex confirmation gate
  const addedMistake = await registered.get('study_mistake').execute({
    action: 'add',
    question: question('MATH1006-one-step', 'One-step mistake question.'),
    error_tags: ['计算'],
  })
  assert.equal(addedMistake.ok, true)
  assert.equal(addedMistake.data.source_id, 'local-personal')

  // One-step assemble + AI variant without double-gate lock
  const assembled = await registered.get('study_paper').execute({
    action: 'assemble', course_codes: ['MATH1006'], count: 1, title: '工具精简测试卷',
  })
  assert.equal(assembled.ok, true)
  const variantRes = await registered.get('study_paper').execute({
    action: 'add_variant',
    paper_id: assembled.data.paper_id,
    question: question('MATH1006-var1', 'Variant stem.'),
    score: 12,
  })
  assert.equal(variantRes.ok, true)
  assert.equal(variantRes.data.question.answer.origin, 'ai')

  // Error serialization never produces [object Object]
  const missingPaper = await registered.get('study_export').execute({ paper_id: 'non-existent', format: 'ppt' })
  assert.equal(missingPaper.ok, false)
  assert.ok(missingPaper.error.message && !missingPaper.error.message.includes('[object Object]'))
  assert.equal(serializeError({ code: 'E_CUSTOM', message: '自定义对象错误' }).message, '[E_CUSTOM] 自定义对象错误')
  assert.notEqual(serializeError({ foo: 'bar' }).message, '[object Object]')
})

test('PPTX exports real editable text layer by default and supports optional rasterizeText mode', async t => {
  const { directory, db, sources } = await setup(t)
  const sourceRoot = path.join(directory, 'bank-ppt')
  await makeBank(sourceRoot, {
    questions: [
      question('MATH1006-p1', '验证极限并说明连续性：求函数极限值'),
    ],
  })
  await sources.add({ source_id: 'bank-a', transport: 'local-dir', location: sourceRoot })
  await sources.sync('bank-a', ['MATH1006'])

  const papers = new PaperService({ db })
  const paper = papers.assemble({ title: '文本层测试讲评', course_codes: ['MATH1006'], count: 1, seed: 7 })
  const render = new RenderService({ db, dataDir: directory, subprocess: createSubprocessService(), bundleRoot: projectRoot })

  const extractPptxTexts = async pptxPath => {
    // pptx is a ZIP archive; inflate slide XMLs using PowerShell/Node zlib or JSZip bundled in pptxgenjs
    const JSZip = (await import('jszip')).default
    const zip = await JSZip.loadAsync(await fs.readFile(pptxPath))
    const texts = []
    for (const [name, entry] of Object.entries(zip.files)) {
      if (!/^ppt\/slides\/slide\d+\.xml$/.test(name)) continue
      const xml = await entry.async('string')
      for (const m of xml.matchAll(/<a:t>([^<]+)<\/a:t>/g)) texts.push(m[1])
    }
    return texts
  }

  const normalPpt = await render.render({ paper_id: paper.paper_id, format: 'ppt', template_id: 'review-classic' })
  assert.equal(normalPpt.status, 'ok')
  const normalTexts = await extractPptxTexts(path.join(directory, normalPpt.artifacts.pptx))
  assert.ok(normalTexts.length >= 5, `Expected native PPTX text runs, got ${normalTexts.length}`)
  assert.ok(normalTexts.some(txt => txt.includes('文本层测试讲评')), 'Cover title should be real text')
  assert.ok(normalTexts.some(txt => txt.includes('验证极限并说明连续性')), 'Question body should be real text')

  const rasterPpt = await render.render({
    paper_id: paper.paper_id, format: 'ppt', template_id: 'review-classic', options: { rasterizeText: true },
  })
  assert.equal(rasterPpt.status, 'ok')
  const rasterTexts = await extractPptxTexts(path.join(directory, rasterPpt.artifacts.pptx))
  assert.equal(rasterTexts.length, 0)
})

test('gaokao template compiles all question types without exam-zh and reports compile log on failure', async t => {
  const { directory, db, sources } = await setup(t)
  const sourceRoot = path.join(directory, 'bank-gk')
  const choiceQ = {
    ...question('MATH1006-gk1', '设函数 $f(x)=x^2$，则极限值为'),
    type: 'single',
    options: [
      { key: 'A', md: '$0$', figures: [] },
      { key: 'B', md: '$1$', figures: [] },
      { key: 'C', md: '$2$', figures: [] },
      { key: 'D', md: '$\\infty$', figures: [] },
    ],
    answer: { md: 'A', figures: [], origin: 'official', origin_detail: 'Official' },
  }
  await makeBank(sourceRoot, { questions: [choiceQ, question('MATH1006-gk2', '纯文本无公式计算题，求 1+1 的结果。')] })
  await sources.add({ source_id: 'bank-a', transport: 'local-dir', location: sourceRoot })
  await sources.sync('bank-a', ['MATH1006'])

  const papers = new PaperService({ db })
  const paper = papers.assemble({ title: '高考版式全题型测试', course_codes: ['MATH1006'], count: 2, seed: 3 })
  const render = new RenderService({ db, dataDir: directory, subprocess: createSubprocessService(), bundleRoot: projectRoot })

  const gkCombined = await render.render({
    paper_id: paper.paper_id, format: 'pdf', template_id: 'gaokao', mode: 'split', options: { splitLayout: 'combined' },
  })
  assert.equal(gkCombined.status, 'ok', gkCombined.log)
  const texContent = await fs.readFile(gkCombined.tex_paths[0], 'utf8')
  assert.ok(texContent.includes('\\documentclass[a4paper,11pt]{ctexart}'))
  assert.ok(!/\\documentclass[^}]*\{exam-zh\}/.test(texContent))
  assert.ok((await fs.stat(path.join(directory, gkCombined.artifacts.inlinePdf))).size > 1000)

  // Verify failed compilation keeps .tex/.log and includes log path & error excerpt in degraded_reason
  const failingSubprocess = {
    async resolveExecutable(cmd) { return cmd },
    spawn() {
      return {
        stdout: null,
        stderr: null,
        done: Promise.resolve({ exitCode: 1, signal: null }),
        terminate() {},
      }
    },
  }
  const failRender = new RenderService({ db, dataDir: directory, subprocess: failingSubprocess, bundleRoot: projectRoot })
  const degraded = await failRender.render({ paper_id: paper.paper_id, format: 'pdf', template_id: 'gaokao', mode: 'inline-solution' })
  assert.equal(degraded.status, 'degraded')
  assert.ok(degraded.degraded_reason.includes('日志：'))
  assert.ok(degraded.log_paths.length >= 1)
  assert.ok(degraded.tex_paths.some(p => p.endsWith('first-attempt.tex')))
})

test('browseQuestions paginates accurately and ProgressService persists practiced state across re-sync', async t => {
  const { directory, db, sources } = await setup(t)
  const sourceRoot = path.join(directory, 'bank-page')
  const items = Array.from({ length: 5 }, (_, idx) => question(`MATH1006-p${idx + 1}`, `Practice item ${idx + 1}.`))
  await makeBank(sourceRoot, { questions: items })
  await sources.add({ source_id: 'bank-a', transport: 'local-dir', location: sourceRoot })
  await sources.sync('bank-a', ['MATH1006'])

  const papers = new PaperService({ db })
  const progress = new ProgressService({ db })

  const page1 = browseQuestions(db, papers, { course_codes: ['MATH1006'], limit: 2, offset: 0 })
  assert.equal(page1.total, 5)
  assert.equal(page1.all_total, 5)
  assert.equal(page1.practiced_total, 0)
  assert.equal(page1.items.length, 2)
  assert.equal(page1.items[0].id, 'MATH1006-p1')
  assert.equal(page1.items[0].practiced, false)

  const page2 = browseQuestions(db, papers, { course_codes: ['MATH1006'], limit: 2, offset: 2 })
  assert.equal(page2.items.length, 2)
  assert.equal(page2.items[0].id, 'MATH1006-p3')

  const marked = progress.mark({ source_id: 'bank-a', question_id: 'MATH1006-p2', last_answer: 'B', last_correct: false })
  assert.equal(marked.practice_count, 1)
  assert.equal(marked.last_correct, 0)
  progress.mark({ source_id: 'bank-a', question_id: 'MATH1006-p4', last_correct: true })

  const onlyDone = browseQuestions(db, papers, { course_codes: ['MATH1006'], practice_status: 'practiced', limit: 10, offset: 0 })
  assert.equal(onlyDone.all_total, 5)
  assert.equal(onlyDone.practiced_total, 2)
  assert.equal(onlyDone.total, 2)
  assert.deepEqual(onlyDone.items.map(x => x.id), ['MATH1006-p2', 'MATH1006-p4'])
  assert.equal(onlyDone.items[0].last_correct, 0)
  assert.equal(onlyDone.items[1].last_correct, 1)

  const onlyUndone = browseQuestions(db, papers, { course_codes: ['MATH1006'], practice_status: 'unpracticed', limit: 10, offset: 0 })
  assert.equal(onlyUndone.total, 3)
  assert.deepEqual(onlyUndone.items.map(x => x.id), ['MATH1006-p1', 'MATH1006-p3', 'MATH1006-p5'])

  // Re-syncing the course preserves practiced progress
  await sources.sync('bank-a', ['MATH1006'])
  const afterSync = browseQuestions(db, papers, { course_codes: ['MATH1006'], practice_status: 'practiced', limit: 10, offset: 0 })
  assert.equal(afterSync.practiced_total, 2)

  // Unmarking removes practiced state cleanly
  assert.equal(progress.unmark({ source_id: 'bank-a', question_id: 'MATH1006-p2' }).removed, true)
  const afterUnmark = browseQuestions(db, papers, { course_codes: ['MATH1006'], practice_status: 'practiced', limit: 10, offset: 0 })
  assert.equal(afterUnmark.practiced_total, 1)
  assert.deepEqual(afterUnmark.items.map(x => x.id), ['MATH1006-p4'])
})
