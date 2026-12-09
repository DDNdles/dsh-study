var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __knownSymbol = (name2, symbol) => (symbol = Symbol[name2]) ? symbol : /* @__PURE__ */ Symbol.for("Symbol." + name2);
var __typeError = (msg) => {
  throw TypeError(msg);
};
var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __decoratorStart = (base) => [, , , __create(base?.[__knownSymbol("metadata")] ?? null)];
var __decoratorStrings = ["class", "method", "getter", "setter", "accessor", "field", "value", "get", "set"];
var __expectFn = (fn) => fn !== void 0 && typeof fn !== "function" ? __typeError("Function expected") : fn;
var __decoratorContext = (kind, name2, done, metadata, fns) => ({ kind: __decoratorStrings[kind], name: name2, metadata, addInitializer: (fn) => done._ ? __typeError("Already initialized") : fns.push(__expectFn(fn || null)) });
var __decoratorMetadata = (array2, target) => __defNormalProp(target, __knownSymbol("metadata"), array2[3]);
var __runInitializers = (array2, flags, self, value) => {
  for (var i = 0, fns = array2[flags >> 1], n = fns && fns.length; i < n; i++) flags & 1 ? fns[i].call(self) : value = fns[i].call(self, value);
  return value;
};
var __decorateElement = (array2, flags, name2, decorators, target, extra) => {
  var fn, it, done, ctx, access, k = flags & 7, s = !!(flags & 8), p = !!(flags & 16);
  var j = k > 3 ? array2.length + 1 : k ? s ? 1 : 2 : 0, key = __decoratorStrings[k + 5];
  var initializers = k > 3 && (array2[j - 1] = []), extraInitializers = array2[j] || (array2[j] = []);
  var desc = k && (!p && !s && (target = target.prototype), k < 5 && (k > 3 || !p) && __getOwnPropDesc(k < 4 ? target : { get [name2]() {
    return __privateGet(this, extra);
  }, set [name2](x) {
    return __privateSet(this, extra, x);
  } }, name2));
  k ? p && k < 4 && __name(extra, (k > 2 ? "set " : k > 1 ? "get " : "") + name2) : __name(target, name2);
  for (var i = decorators.length - 1; i >= 0; i--) {
    ctx = __decoratorContext(k, name2, done = {}, array2[3], extraInitializers);
    if (k) {
      ctx.static = s, ctx.private = p, access = ctx.access = { has: p ? (x) => __privateIn(target, x) : (x) => name2 in x };
      if (k ^ 3) access.get = p ? (x) => (k ^ 1 ? __privateGet : __privateMethod)(x, target, k ^ 4 ? extra : desc.get) : (x) => x[name2];
      if (k > 2) access.set = p ? (x, y) => __privateSet(x, target, y, k ^ 4 ? extra : desc.set) : (x, y) => x[name2] = y;
    }
    it = (0, decorators[i])(k ? k < 4 ? p ? extra : desc[key] : k > 4 ? void 0 : { get: desc.get, set: desc.set } : target, ctx), done._ = 1;
    if (k ^ 4 || it === void 0) __expectFn(it) && (k > 4 ? initializers.unshift(it) : k ? p ? extra = it : desc[key] = it : target = it);
    else if (typeof it !== "object" || it === null) __typeError("Object expected");
    else __expectFn(fn = it.get) && (desc.get = fn), __expectFn(fn = it.set) && (desc.set = fn), __expectFn(fn = it.init) && initializers.unshift(fn);
  }
  return k || __decoratorMetadata(array2, target), desc && __defProp(target, name2, desc), p ? k ^ 4 ? extra : desc : target;
};
var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);
var __accessCheck = (obj, member, msg) => member.has(obj) || __typeError("Cannot " + msg);
var __privateIn = (member, obj) => Object(obj) !== obj ? __typeError('Cannot use the "in" operator on this value') : member.has(obj);
var __privateGet = (obj, member, getter) => (__accessCheck(obj, member, "read from private field"), getter ? getter.call(obj) : member.get(obj));
var __privateSet = (obj, member, value, setter) => (__accessCheck(obj, member, "write to private field"), setter ? setter.call(obj, value) : member.set(obj, value), value);
var __privateMethod = (obj, member, method) => (__accessCheck(obj, member, "access private method"), method);

// src/host/index.js
import fs8 from "node:fs/promises";
import path8 from "node:path";
import { createRequire as createRequire2 } from "node:module";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
import Schema from "@deepseek-ai/schemastery";

// src/host/db.js
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
var schema = `
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;
PRAGMA synchronous = FULL;
PRAGMA busy_timeout = 5000;

CREATE TABLE IF NOT EXISTS schema_version (
  version INTEGER NOT NULL
);
INSERT INTO schema_version SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM schema_version);

CREATE TABLE IF NOT EXISTS sources (
  source_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  transport TEXT NOT NULL,
  location TEXT NOT NULL,
  ref TEXT,
  mirror_url TEXT,
  asset_base_url TEXT,
  manifest_json TEXT,
  data_version TEXT,
  last_synced_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS courses (
  source_id TEXT NOT NULL REFERENCES sources(source_id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  name_en TEXT NOT NULL,
  department TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  total_questions INTEGER NOT NULL,
  meta_json TEXT NOT NULL,
  meta_sha256 TEXT,
  taxonomy_sha256 TEXT,
  questions_sha256 TEXT,
  installed INTEGER NOT NULL DEFAULT 0,
  installed_at TEXT,
  PRIMARY KEY (source_id, code)
);

CREATE TABLE IF NOT EXISTS taxonomy (
  source_id TEXT NOT NULL,
  course_code TEXT NOT NULL,
  kp_id TEXT NOT NULL,
  parent_id TEXT,
  level INTEGER NOT NULL,
  name TEXT NOT NULL,
  chapter_ref TEXT,
  PRIMARY KEY (source_id, course_code, kp_id),
  FOREIGN KEY (source_id, course_code) REFERENCES courses(source_id, code) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS questions (
  source_id TEXT NOT NULL,
  id TEXT NOT NULL,
  course_code TEXT NOT NULL,
  type TEXT NOT NULL,
  stem_md TEXT NOT NULL,
  answer_md TEXT NOT NULL,
  answer_origin TEXT NOT NULL,
  answer_origin_detail TEXT NOT NULL,
  solution_md TEXT NOT NULL,
  difficulty INTEGER NOT NULL,
  source_kind TEXT NOT NULL,
  source_batch TEXT NOT NULL,
  source_ref TEXT NOT NULL,
  source_year INTEGER,
  source_term TEXT,
  source_exam_kind TEXT,
  source_url TEXT,
  source_rights TEXT NOT NULL,
  quarantined INTEGER NOT NULL,
  quarantine_reason TEXT,
  confidence REAL,
  note TEXT,
  overlap_hint TEXT,
  has_figures INTEGER NOT NULL DEFAULT 0,
  raw_json TEXT NOT NULL,
  PRIMARY KEY (source_id, id),
  FOREIGN KEY (source_id, course_code) REFERENCES courses(source_id, code) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS questions_course ON questions(source_id, course_code, type, difficulty);

CREATE TABLE IF NOT EXISTS question_kp (
  source_id TEXT NOT NULL,
  question_id TEXT NOT NULL,
  course_code TEXT NOT NULL,
  kp_id TEXT NOT NULL,
  PRIMARY KEY (source_id, question_id, kp_id),
  FOREIGN KEY (source_id, question_id) REFERENCES questions(source_id, id) ON DELETE CASCADE
);

CREATE VIRTUAL TABLE IF NOT EXISTS questions_fts USING fts5(
  source_id UNINDEXED,
  id UNINDEXED,
  course_code UNINDEXED,
  stem_md,
  answer_md,
  solution_md,
  source_ref,
  keywords,
  tokenize='unicode61'
);

CREATE TABLE IF NOT EXISTS mistakes (
  mistake_id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL,
  course_code TEXT NOT NULL,
  question_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unmastered',
  wrong_count INTEGER NOT NULL DEFAULT 1,
  review_count INTEGER NOT NULL DEFAULT 0,
  ease_factor REAL NOT NULL DEFAULT 2.5,
  interval_days INTEGER NOT NULL DEFAULT 1,
  next_review_at TEXT NOT NULL,
  last_wrong_at TEXT NOT NULL,
  last_reviewed_at TEXT,
  error_tags_json TEXT NOT NULL DEFAULT '[]',
  wrong_attempt_md TEXT NOT NULL DEFAULT '',
  reflection_md TEXT NOT NULL DEFAULT '',
  question_snapshot_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (source_id, question_id)
);

CREATE TABLE IF NOT EXISTS mistake_reviews (
  review_id TEXT PRIMARY KEY,
  mistake_id TEXT NOT NULL REFERENCES mistakes(mistake_id) ON DELETE CASCADE,
  rating TEXT NOT NULL,
  note_md TEXT NOT NULL DEFAULT '',
  reviewed_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS mistake_drafts (
  draft_id TEXT PRIMARY KEY,
  question_json TEXT NOT NULL,
  error_tags_json TEXT NOT NULL,
  wrong_attempt_md TEXT NOT NULL,
  reflection_md TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS variant_drafts (
  draft_id TEXT PRIMARY KEY,
  paper_id TEXT NOT NULL,
  question_json TEXT NOT NULL,
  score REAL NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS papers (
  paper_id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  mode TEXT NOT NULL,
  course_codes_json TEXT NOT NULL,
  header_meta_json TEXT NOT NULL,
  config_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS paper_items (
  paper_id TEXT NOT NULL REFERENCES papers(paper_id) ON DELETE CASCADE,
  seq INTEGER NOT NULL,
  section_index INTEGER NOT NULL,
  section_title TEXT NOT NULL,
  sub_seq INTEGER NOT NULL,
  source_id TEXT NOT NULL,
  question_id TEXT NOT NULL,
  score REAL NOT NULL,
  is_original_redo INTEGER NOT NULL DEFAULT 0,
  is_ai_variant INTEGER NOT NULL DEFAULT 0,
  comment_md TEXT,
  question_snapshot_json TEXT NOT NULL,
  PRIMARY KEY (paper_id, seq)
);

CREATE TABLE IF NOT EXISTS exports (
  export_id TEXT PRIMARY KEY,
  paper_id TEXT NOT NULL REFERENCES papers(paper_id) ON DELETE CASCADE,
  format TEXT NOT NULL,
  template_id TEXT NOT NULL,
  export_mode TEXT NOT NULL,
  options_json TEXT NOT NULL,
  artifacts_json TEXT NOT NULL,
  status TEXT NOT NULL,
  degraded_reason TEXT,
  log_excerpt TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS question_feedback (
  feedback_id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL,
  question_id TEXT NOT NULL,
  course_code TEXT NOT NULL,
  categories_json TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  delivery_status TEXT NOT NULL DEFAULT 'local',
  issue_urls_json TEXT NOT NULL DEFAULT '[]',
  markdown TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS question_progress (
  source_id TEXT NOT NULL,
  question_id TEXT NOT NULL,
  course_code TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'done',
  practice_count INTEGER NOT NULL DEFAULT 1,
  last_answer TEXT NOT NULL DEFAULT '',
  last_correct INTEGER,
  last_practiced_at TEXT NOT NULL,
  PRIMARY KEY (source_id, question_id)
);
CREATE INDEX IF NOT EXISTS question_progress_course ON question_progress(course_code, status);
`;
function createDatabase(dataDir) {
  const dbDir = path.join(dataDir, "db");
  fs.mkdirSync(dbDir, { recursive: true });
  const db = new DatabaseSync(path.join(dbDir, "study.sqlite"));
  db.exec(schema);
  const version = db.prepare("SELECT version FROM schema_version").get()?.version;
  if (version !== 1) throw new Error(`Unsupported dsh-study database schema ${version}`);
  return db;
}
function transaction(db, operation) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const value = operation();
    db.exec("COMMIT");
    return value;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
function upsertQuestion(db, sourceId, question2) {
  const { source, tags, stem, answer, solution, quality } = question2;
  const statement = db.prepare(`
    INSERT INTO questions (
      source_id, id, course_code, type, stem_md, answer_md, answer_origin,
      answer_origin_detail, solution_md, difficulty, source_kind, source_batch,
      source_ref, source_year, source_term, source_exam_kind, source_url,
      source_rights, quarantined, quarantine_reason, confidence, note, overlap_hint,
      has_figures, raw_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(source_id, id) DO UPDATE SET
      course_code=excluded.course_code, type=excluded.type, stem_md=excluded.stem_md,
      answer_md=excluded.answer_md, answer_origin=excluded.answer_origin,
      answer_origin_detail=excluded.answer_origin_detail, solution_md=excluded.solution_md,
      difficulty=excluded.difficulty, source_kind=excluded.source_kind,
      source_batch=excluded.source_batch, source_ref=excluded.source_ref,
      source_year=excluded.source_year, source_term=excluded.source_term,
      source_exam_kind=excluded.source_exam_kind, source_url=excluded.source_url,
      source_rights=excluded.source_rights, quarantined=excluded.quarantined,
      quarantine_reason=excluded.quarantine_reason, confidence=excluded.confidence,
      note=excluded.note, overlap_hint=excluded.overlap_hint,
      has_figures=excluded.has_figures, raw_json=excluded.raw_json
  `);
  statement.run(
    sourceId,
    question2.id,
    question2.course_code,
    question2.type,
    stem.md,
    answer.md,
    answer.origin,
    answer.origin_detail,
    solution.md,
    tags.difficulty,
    source.kind,
    source.batch,
    source.ref,
    source.year,
    source.term,
    source.exam_kind,
    source.url,
    source.rights,
    quality.quarantined ? 1 : 0,
    quality.quarantine_reason,
    quality.confidence,
    quality.note,
    quality.overlap_hint,
    stem.figures.length || answer.figures.length || solution.figures.length ? 1 : 0,
    JSON.stringify(question2)
  );
  db.prepare("DELETE FROM question_kp WHERE source_id=? AND question_id=?").run(sourceId, question2.id);
  const addKp = db.prepare("INSERT INTO question_kp(source_id, question_id, course_code, kp_id) VALUES(?,?,?,?)");
  for (const kpId of tags.kp_ids) addKp.run(sourceId, question2.id, question2.course_code, kpId);
  db.prepare("DELETE FROM questions_fts WHERE source_id=? AND id=?").run(sourceId, question2.id);
  db.prepare(`
    INSERT INTO questions_fts(source_id, id, course_code, stem_md, answer_md, solution_md, source_ref, keywords)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    sourceId,
    question2.id,
    question2.course_code,
    stem.md,
    answer.md,
    solution.md,
    source.ref,
    tags.keywords.join(" ")
  );
}
function getQuestion(db, sourceId, questionId) {
  const row = db.prepare("SELECT raw_json FROM questions WHERE source_id=? AND id=?").get(sourceId, questionId);
  return row ? JSON.parse(row.raw_json) : null;
}

// src/host/errors.js
function formatErrorMessage(error, fallback = "\u64CD\u4F5C\u5931\u8D25") {
  if (error == null) return fallback;
  if (typeof error === "string") return error.trim() || fallback;
  if (error instanceof Error) {
    const parts = [error.message || error.name];
    if (error.cause) {
      const causeMsg = formatErrorMessage(error.cause, "");
      if (causeMsg && !parts[0]?.includes(causeMsg)) parts.push(`\u539F\u56E0\uFF1A${causeMsg}`);
    }
    return parts.filter(Boolean).join("\uFF1B") || fallback;
  }
  if (typeof error === "object") {
    const candidates = [
      error.message,
      error.error?.message,
      error.reason instanceof Error ? error.reason.message : typeof error.reason === "string" ? error.reason : null,
      error.detail,
      error.statusText
    ].filter((v) => typeof v === "string" && v.trim());
    if (candidates.length) {
      const code = typeof error.code === "string" && error.code ? `[${error.code}] ` : "";
      return `${code}${candidates[0].trim()}`;
    }
    try {
      const json2 = JSON.stringify(error);
      if (json2 && json2 !== "{}") return json2.slice(0, 600);
    } catch {
    }
  }
  const str = String(error);
  return str === "[object Object]" ? fallback : str;
}
function createStageError(stage, error, extra = {}) {
  const message = formatErrorMessage(error, "\u6267\u884C\u5931\u8D25");
  const wrapped = new Error(`[${stage}] ${message}`);
  wrapped.code = error?.code || `study/${stage}`;
  wrapped.stage = stage;
  wrapped.details = { ...error?.details ?? {}, ...extra };
  if (error instanceof Error) wrapped.cause = error;
  return wrapped;
}
function serializeError(error, defaultStage = "") {
  const stage = error?.stage || defaultStage || void 0;
  const code = typeof error?.code === "string" && error.code ? error.code : "study/error";
  const message = formatErrorMessage(error, "\u64CD\u4F5C\u5931\u8D25");
  const details = error?.details && typeof error.details === "object" ? error.details : {};
  return {
    code,
    ...stage ? { stage } : {},
    message,
    details
  };
}

// src/host/feedback.js
import { randomUUID } from "node:crypto";
var FEEDBACK_CATEGORIES = [
  { id: "stem_error", label: "\u9898\u5E72\u9519\u8BEF" },
  { id: "solution_error", label: "\u7B54\u6848\u6216\u89E3\u6790\u9519\u8BEF" },
  { id: "source_error", label: "\u6765\u6E90/\u5E74\u4EFD\u9519\u8BEF" },
  { id: "image_blurry", label: "\u56FE\u7247\u4E0D\u6E05\u6670" },
  { id: "image_cropped", label: "\u56FE\u7247\u88AB\u622A\u65AD" },
  { id: "latex_format", label: "\u516C\u5F0F\u6392\u7248\u5F02\u5E38" },
  { id: "taxonomy_error", label: "\u77E5\u8BC6\u70B9\u5F52\u7C7B\u9519\u8BEF" },
  { id: "other", label: "\u5176\u4ED6\u95EE\u9898" }
];
var CATEGORY_BY_ID = new Map(FEEDBACK_CATEGORIES.map((c) => [c.id, c]));
var CATEGORY_BY_LABEL = new Map(FEEDBACK_CATEGORIES.map((c) => [c.label, c]));
var BUILTIN_REPO_MIRRORS = {
  "ustc-gitlab": {
    gitlab: "https://git.ustc.edu.cn/zzl_stella05/USTC-Question-Bank",
    github: "DDNdles/USTC-Question-Bank"
  },
  "ustc-official": {
    gitlab: "https://git.ustc.edu.cn/zzl_stella05/USTC-Question-Bank",
    github: "DDNdles/USTC-Question-Bank"
  }
};
function normalizeCategories(raw) {
  const list = Array.isArray(raw) ? raw : [];
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const item of list) {
    const text = String(item ?? "").trim();
    if (!text) continue;
    const found = CATEGORY_BY_ID.get(text) ?? CATEGORY_BY_LABEL.get(text);
    if (found && !seen.has(found.id)) {
      seen.add(found.id);
      out.push(found);
    } else if (!seen.has(text)) {
      seen.add(text);
      out.push({ id: "other", label: text });
    }
  }
  return out;
}
function excerpt(md, maxLen = 280) {
  const clean = String(md ?? "").replace(/\s+/g, " ").trim();
  if (!clean) return "\uFF08\u65E0\uFF09";
  return clean.length > maxLen ? `${clean.slice(0, maxLen)}\u2026` : clean;
}
function parseGitLabRepo(urlText) {
  const text = String(urlText ?? "").trim();
  if (!text) return null;
  const match = text.match(/^(https?:\/\/[^/]+\/[^/]+\/[^/]+?)(?:\/-\/raw\/|\/-\/tree\/|\/-\/blob\/|\.git$|\/?$)/);
  if (!match) return null;
  const repo = match[1].replace(/\.git$/, "");
  if (/^https?:\/\/github\.com\//i.test(repo) || /^https?:\/\/raw\.githubusercontent\.com\//i.test(repo)) {
    return null;
  }
  return repo;
}
function parseGitHubRepo(value) {
  const text = String(value ?? "").trim();
  if (!text) return null;
  if (/^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/.test(text)) return text;
  const m = text.match(/^https?:\/\/github\.com\/([A-Za-z0-9._-]+\/[A-Za-z0-9._-]+?)(?:\.git|\/|$)/i);
  return m ? m[1] : null;
}
function buildIssueChannels({ source, manifest, title, shortMarkdown }) {
  const channels = [];
  const seenUrls = /* @__PURE__ */ new Set();
  const addChannel = (id, label, url, primary = false) => {
    if (!url || seenUrls.has(url)) return;
    seenUrls.add(url);
    channels.push({ id, label, url, primary });
  };
  const builtin = BUILTIN_REPO_MIRRORS[source?.source_id];
  let gitlabRepo = builtin?.gitlab ?? null;
  let githubRepo = builtin?.github ?? null;
  if (!gitlabRepo && source?.transport === "http-manifest" && /\/-\/raw\//.test(source.location)) {
    gitlabRepo = parseGitLabRepo(source.location);
  }
  if (!gitlabRepo && source?.transport === "git") {
    gitlabRepo = parseGitLabRepo(source.location);
  }
  if (!githubRepo && source?.transport === "github-raw") {
    githubRepo = parseGitHubRepo(source.location);
  }
  if (!githubRepo && manifest?.repository) {
    githubRepo = parseGitHubRepo(manifest.repository);
  }
  if (!gitlabRepo && manifest?.repository) {
    gitlabRepo = parseGitLabRepo(manifest.repository);
  }
  if (gitlabRepo) {
    const isUstc = /^https?:\/\/git\.ustc\.edu\.cn\//i.test(gitlabRepo);
    const params = new URLSearchParams();
    params.set("issue[title]", title);
    params.set("issue[description]", shortMarkdown);
    addChannel(
      "gitlab",
      isUstc ? "\u63D0\u4EA4\u5230 USTC GitLab\uFF08\u6821\u5185\u514D\u4EE3\u7406 \xB7 \u5DF2\u81EA\u52A8\u586B\u597D\uFF09" : "\u63D0\u4EA4\u5230 GitLab Issue\uFF08\u5DF2\u81EA\u52A8\u586B\u597D\uFF09",
      `${gitlabRepo}/-/issues/new?${params.toString()}`,
      true
    );
  }
  if (githubRepo) {
    const params = new URLSearchParams();
    params.set("title", title);
    params.set("body", shortMarkdown);
    addChannel(
      "github",
      "\u63D0\u4EA4\u5230 GitHub Issue\uFF08\u5DF2\u81EA\u52A8\u586B\u597D\uFF09",
      `https://github.com/${githubRepo}/issues/new?${params.toString()}`,
      !gitlabRepo
    );
  }
  if (manifest?.feedback_url && /^https?:\/\//i.test(manifest.feedback_url)) {
    addChannel("custom", "\u6253\u5F00\u9898\u5E93\u53CD\u9988\u9875", manifest.feedback_url, channels.length === 0);
  }
  return channels;
}
var FeedbackService = class {
  constructor({ db, fetchImpl = fetch }) {
    this.db = db;
    this.fetchImpl = fetchImpl;
  }
  list({ source_id, course_code, limit = 100 } = {}) {
    const where = [];
    const params = [];
    if (source_id) {
      where.push("source_id=?");
      params.push(source_id);
    }
    if (course_code) {
      where.push("course_code=?");
      params.push(course_code);
    }
    const rows = this.db.prepare(`
      SELECT feedback_id, source_id, question_id, course_code, categories_json,
        detail, delivery_status, issue_urls_json, markdown, created_at
      FROM question_feedback
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY created_at DESC LIMIT ?
    `).all(...params, Math.max(1, Math.min(200, Math.trunc(limit))));
    return rows.map((row) => ({
      ...row,
      categories: JSON.parse(row.categories_json || "[]"),
      issue_channels: JSON.parse(row.issue_urls_json || "[]"),
      categories_json: void 0,
      issue_urls_json: void 0
    }));
  }
  async submit({ source_id, question_id, categories = [], detail = "" }, signal) {
    const sid = String(source_id ?? "").trim();
    const qid = String(question_id ?? "").trim();
    if (!sid || !qid) throw new Error("\u7F3A\u5C11\u9898\u76EE\u6765\u6E90\u6216\u7F16\u53F7");
    const parsedCategories = normalizeCategories(categories);
    const detailText = String(detail ?? "").trim().slice(0, 2e3);
    if (!parsedCategories.length && !detailText) {
      throw new Error("\u8BF7\u81F3\u5C11\u9009\u62E9\u4E00\u9879\u95EE\u9898\u7C7B\u578B\u6216\u586B\u5199\u5177\u4F53\u8BF4\u660E");
    }
    const qRow = this.db.prepare(`
      SELECT q.source_id, q.id, q.course_code, q.source_ref, q.source_year, q.raw_json,
        c.name AS course_name
      FROM questions q
      LEFT JOIN courses c ON c.source_id=q.source_id AND c.code=q.course_code
      WHERE q.source_id=? AND q.id=?
    `).get(sid, qid);
    let question2 = qRow ? JSON.parse(qRow.raw_json) : null;
    let courseCode = qRow?.course_code ?? "";
    let courseName = qRow?.course_name ?? courseCode;
    if (!question2) {
      const mRow = this.db.prepare(`
        SELECT course_code, question_snapshot_json FROM mistakes
        WHERE source_id=? AND question_id=? ORDER BY updated_at DESC LIMIT 1
      `).get(sid, qid);
      if (!mRow) throw new Error("\u672A\u627E\u5230\u5BF9\u5E94\u7684\u9898\u76EE\u8BB0\u5F55");
      question2 = JSON.parse(mRow.question_snapshot_json);
      courseCode = mRow.course_code;
      courseName = courseCode;
    }
    const source = this.db.prepare("SELECT * FROM sources WHERE source_id=?").get(sid);
    let manifest = null;
    if (source?.manifest_json) {
      try {
        manifest = JSON.parse(source.manifest_json);
      } catch {
      }
    }
    const labels = parsedCategories.map((c) => c.label);
    const summaryTags = labels.length ? labels.join(" / ") : "\u9898\u76EE\u53CD\u9988";
    const title = `[\u9898\u76EE\u53CD\u9988][${courseCode}] ${qid} \xB7 ${summaryTags}`.slice(0, 140);
    const sourceRef = question2.source?.ref || qRow?.source_ref || "\uFF08\u65E0\uFF09";
    const dataVer = source?.data_version || manifest?.data_version || "unknown";
    const sourceLabel = source ? `${source.name} (\`${source.source_id}\`, v${dataVer})` : `\`${sid}\``;
    const figureList = [
      ...question2.stem?.figures ?? [],
      ...question2.answer?.figures ?? [],
      ...question2.solution?.figures ?? []
    ].map((f) => f.path).filter(Boolean);
    const buildMarkdown = (stemLimit, ansLimit) => [
      "### \u9898\u76EE\u95EE\u9898\u53CD\u9988",
      "",
      `- **\u8BFE\u7A0B**\uFF1A${courseName} (\`${courseCode}\`)`,
      `- **\u9898\u76EE ID**\uFF1A\`${qid}\``,
      `- **\u9898\u5E93\u6E90**\uFF1A${sourceLabel}`,
      `- **\u9898\u76EE\u51FA\u5904**\uFF1A${sourceRef}`,
      `- **\u95EE\u9898\u7C7B\u578B**\uFF1A${labels.length ? labels.join("\u3001") : "\u5176\u4ED6\u95EE\u9898"}`,
      detailText ? `- **\u8865\u5145\u8BF4\u660E**\uFF1A${detailText}` : null,
      figureList.length ? `- **\u6D89\u53CA\u914D\u56FE**\uFF1A${figureList.map((p) => `\`${p}\``).join("\u3001")}` : null,
      "",
      "#### \u539F\u9898\u6458\u8981",
      `> ${excerpt(question2.stem?.md, stemLimit)}`,
      question2.answer?.md ? `
#### \u5F53\u524D\u7B54\u6848\u6458\u8981
> ${excerpt(question2.answer.md, ansLimit)}` : null
    ].filter((line) => line !== null).join("\n");
    const fullMarkdown = buildMarkdown(480, 240);
    const shortMarkdown = buildMarkdown(200, 120);
    const issueChannels = buildIssueChannels({ source, manifest, title, shortMarkdown });
    const feedbackId = `fb-${randomUUID().slice(0, 10)}`;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    let deliveryStatus = issueChannels.length ? "prepared" : "local";
    let deliveryError = null;
    let deliveredIssueUrl = null;
    const endpoint = manifest?.feedback_endpoint;
    if (typeof endpoint === "string" && /^https?:\/\//i.test(endpoint.trim())) {
      try {
        const res = await this.fetchImpl(endpoint.trim(), {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            schema: "dsh-study-feedback/1.0",
            feedback_id: feedbackId,
            source_id: sid,
            data_version: dataVer,
            course_code: courseCode,
            course_name: courseName,
            question_id: qid,
            source_ref: sourceRef,
            categories: parsedCategories.map((c) => c.id),
            category_labels: labels,
            detail: detailText,
            figures: figureList,
            title,
            markdown: fullMarkdown,
            created_at: now
          }),
          signal: signal ?? AbortSignal.timeout(8e3)
        });
        if (res.ok) {
          deliveryStatus = "delivered";
          try {
            const body = await res.json();
            if (typeof body?.issue_url === "string" && /^https?:\/\//i.test(body.issue_url)) {
              deliveredIssueUrl = body.issue_url;
            }
          } catch {
          }
        } else {
          deliveryError = `\u76F4\u63A8\u63A5\u53E3\u8FD4\u56DE ${res.status}\uFF0C\u5DF2\u6539\u7528\u624B\u52A8/Issue \u63D0\u4EA4\u65B9\u5F0F`;
        }
      } catch (error) {
        deliveryError = `\u76F4\u63A8\u6682\u65F6\u4E0D\u53EF\u8FBE\uFF08${error instanceof Error ? error.message : String(error)}\uFF09\uFF0C\u53EF\u4F7F\u7528\u4E0B\u65B9\u94FE\u63A5\u63D0\u4EA4`;
      }
    }
    this.db.prepare(`
      INSERT INTO question_feedback (
        feedback_id, source_id, question_id, course_code, categories_json,
        detail, delivery_status, issue_urls_json, markdown, created_at
      ) VALUES (?,?,?,?,?,?,?,?,?,?)
    `).run(
      feedbackId,
      sid,
      qid,
      courseCode,
      JSON.stringify(labels),
      detailText,
      deliveryStatus,
      JSON.stringify(issueChannels),
      fullMarkdown,
      now
    );
    return {
      feedback_id: feedbackId,
      source_id: sid,
      question_id: qid,
      course_code: courseCode,
      categories: labels,
      detail: detailText,
      delivery_status: deliveryStatus,
      delivery_error: deliveryError,
      delivered_issue_url: deliveredIssueUrl,
      issue_channels: issueChannels,
      title,
      markdown: fullMarkdown,
      created_at: now
    };
  }
};

// src/host/latex-env.js
import fs2 from "node:fs/promises";
import { createWriteStream } from "node:fs";
import os from "node:os";
import path2 from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

// src/host/process.js
async function runProcess(subprocess, argv, {
  cwd,
  env,
  signal,
  timeoutMs = 6e4,
  check = true
} = {}) {
  if (!subprocess) throw new Error("DSH subprocess service is unavailable");
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(new Error(`Subprocess timed out after ${timeoutMs}ms`)), timeoutMs);
  const abort = () => controller.abort(signal.reason ?? new Error("Subprocess was cancelled"));
  signal?.addEventListener("abort", abort, { once: true });
  if (signal?.aborted) abort();
  let handle;
  try {
    handle = subprocess.spawn({
      argv,
      cwd,
      ...env ? { env } : {},
      stdio: { stdin: "ignore", stdout: "pipe", stderr: "pipe" },
      graceMs: 2e3,
      signal: controller.signal
    });
    const capture = (stream) => new Promise((resolve, reject) => {
      if (!stream) return resolve("");
      const chunks = [];
      let size = 0;
      stream.on("data", (chunk) => {
        const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        chunks.push(bytes);
        size += bytes.length;
        while (size > 1e6 && chunks.length) {
          const excess = size - 1e6;
          if (chunks[0].length <= excess) size -= chunks.shift().length;
          else {
            chunks[0] = chunks[0].subarray(excess);
            size -= excess;
          }
        }
      });
      stream.on("end", () => resolve(Buffer.concat(chunks, size).toString("utf8")));
      stream.on("error", reject);
    });
    const completion = handle.done ?? handle.waitForExit();
    const [stdout, stderr, status] = await Promise.all([
      capture(handle.stdout),
      capture(handle.stderr),
      completion
    ]);
    if (controller.signal.aborted) throw controller.signal.reason;
    const exitCode = typeof status === "number" ? status : status?.exitCode ?? status?.code ?? null;
    if (check && exitCode !== 0) {
      const detail = `${stderr}
${stdout}`.trim().slice(-4e3);
      throw new Error(`Command failed (${exitCode ?? "unknown exit"}): ${argv[0]}${detail ? `
${detail}` : ""}`);
    }
    return { stdout, stderr, exitCode };
  } catch (error) {
    if (handle) {
      handle.terminate?.();
      await (handle.waitForExit?.() ?? handle.done)?.catch?.(() => {
      });
    }
    if (controller.signal.aborted) throw controller.signal.reason ?? error;
    throw error;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abort);
  }
}

// src/host/latex-env.js
var FALLBACK_TINYTEX_TAG = "v2026.11";
var REQUIRED_TEX_PACKAGES = [
  "ctex",
  "xecjk",
  "zhnumber",
  "fandol",
  "environ",
  "needspace",
  "eso-pic",
  "lastpage",
  "enumitem",
  "booktabs",
  "fancyhdr",
  "pgf",
  "unicode-math",
  "fontspec",
  "l3packages",
  "l3kernel"
];
var CTAN_MIRRORS = [
  "https://mirrors.ustc.edu.cn/CTAN/systems/texlive/tlnet",
  "https://mirrors.tuna.tsinghua.edu.cn/CTAN/systems/texlive/tlnet"
];
var LatexEnvService = class {
  constructor({ dataDir, subprocess, xelatexBin = "xelatex", mirrorBaseUrl = "" }) {
    this.dataDir = dataDir;
    this.subprocess = subprocess;
    this.xelatexBin = xelatexBin || "xelatex";
    this.mirrorBaseUrl = mirrorBaseUrl || "";
    this.runtimeDir = path2.join(dataDir, "runtime");
    this.installTask = null;
    this.state = {
      installing: false,
      stage: "",
      detail: "",
      percent: 0,
      error: null
    };
  }
  async detect(configuredBin = this.xelatexBin, signal) {
    const bin = String(configuredBin || "xelatex").trim();
    const isDefault = bin === "xelatex" || bin === "xelatex.exe";
    if (bin.includes("/") || bin.includes("\\")) {
      if (await isExecutableFile(bin)) {
        return this.formatStatus(true, bin, "configured");
      }
      return this.formatStatus(false, null, null);
    }
    if (this.subprocess?.resolveExecutable) {
      try {
        const resolved = await this.subprocess.resolveExecutable(bin, void 0, signal);
        if (resolved) return this.formatStatus(true, resolved, "path");
      } catch {
      }
    }
    if (!isDefault) {
      return this.formatStatus(false, null, null);
    }
    const managed = await this.findInTinyTexRoot(path2.join(this.runtimeDir, "TinyTeX")) ?? await this.findInTinyTexRoot(path2.join(this.runtimeDir, ".TinyTeX"));
    if (managed) return this.formatStatus(true, managed, "managed");
    const systemBin = await findSystemXelatex();
    if (systemBin) return this.formatStatus(true, systemBin, "system");
    return this.formatStatus(false, null, null);
  }
  formatStatus(available, executable, source) {
    return {
      available,
      executable,
      source,
      installing: this.state.installing,
      stage: this.state.stage,
      detail: this.state.detail,
      percent: this.state.percent,
      error: this.state.error
    };
  }
  status() {
    return { ...this.state };
  }
  async findInTinyTexRoot(root) {
    const binDir = path2.join(root, "bin");
    const exeName = process.platform === "win32" ? "xelatex.exe" : "xelatex";
    let entries;
    try {
      entries = await fs2.readdir(binDir, { withFileTypes: true });
    } catch {
      return null;
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const candidate = path2.join(binDir, entry.name, exeName);
      if (await isExecutableFile(candidate)) return candidate;
    }
    return null;
  }
  install(options = {}) {
    if (this.installTask) return this.installTask;
    if (!this.subprocess) {
      return Promise.reject(new Error("\u5F53\u524D\u73AF\u5883\u7F3A\u5C11\u5B50\u8FDB\u7A0B\u80FD\u529B\uFF0C\u65E0\u6CD5\u81EA\u52A8\u5B89\u88C5 LaTeX"));
    }
    this.state = {
      installing: true,
      stage: "preparing",
      detail: "\u6B63\u5728\u68C0\u6D4B\u5E76\u83B7\u53D6\u8F7B\u91CF LaTeX\uFF08TinyTeX\uFF09\u7248\u672C\u4FE1\u606F\u2026",
      percent: 4,
      error: null
    };
    const task = this.runInstall(options).finally(() => {
      this.installTask = null;
    });
    this.installTask = task;
    return task;
  }
  async runInstall({ mirrorBaseUrl = this.mirrorBaseUrl, signal } = {}) {
    const tmpDir = path2.join(this.runtimeDir, "tmp");
    try {
      const existing = await this.detect("xelatex", signal);
      if (existing.available) {
        this.state = {
          installing: false,
          stage: "done",
          detail: "LaTeX \u73AF\u5883\u5DF2\u5C31\u7EEA",
          percent: 100,
          error: null
        };
        return this.detect("xelatex", signal);
      }
      await fs2.mkdir(tmpDir, { recursive: true });
      const asset = await resolveTinyTexAsset(mirrorBaseUrl, signal);
      const archivePath = path2.join(tmpDir, asset.name);
      this.state = {
        installing: true,
        stage: "downloading",
        detail: `\u6B63\u5728\u4E0B\u8F7D ${asset.name}\u2026`,
        percent: 8,
        error: null
      };
      await downloadWithProgress(asset.url, archivePath, (loaded, total) => {
        const mb = (loaded / 1024 / 1024).toFixed(1);
        const pct = total > 0 ? Math.min(58, 8 + Math.round(loaded / total * 50)) : 28;
        const totalStr = total > 0 ? ` / ${(total / 1024 / 1024).toFixed(0)} MB` : "";
        this.state = {
          installing: true,
          stage: "downloading",
          detail: `\u6B63\u5728\u4E0B\u8F7D TinyTeX\uFF08${mb}${totalStr}\uFF09\u2026`,
          percent: pct,
          error: null
        };
      }, signal);
      this.state = {
        installing: true,
        stage: "extracting",
        detail: "\u6B63\u5728\u89E3\u538B LaTeX \u6392\u7248\u5F15\u64CE\uFF08\u65E0\u9700\u7BA1\u7406\u5458\u6743\u9650\uFF09\u2026",
        percent: 62,
        error: null
      };
      if (process.platform === "win32") {
        await runProcess(this.subprocess, [archivePath, "-y", `-o${this.runtimeDir}`], {
          cwd: this.runtimeDir,
          signal,
          timeoutMs: 18e4
        });
      } else {
        const tarBin = await this.subprocess.resolveExecutable("tar", void 0, signal);
        await runProcess(this.subprocess, [tarBin, "-xf", archivePath, "-C", this.runtimeDir], {
          cwd: this.runtimeDir,
          signal,
          timeoutMs: 18e4
        });
      }
      const xelatexPath = await this.findInTinyTexRoot(path2.join(this.runtimeDir, "TinyTeX")) ?? await this.findInTinyTexRoot(path2.join(this.runtimeDir, ".TinyTeX"));
      if (!xelatexPath) {
        throw new Error("TinyTeX \u89E3\u538B\u5B8C\u6210\u4F46\u672A\u627E\u5230 xelatex \u53EF\u6267\u884C\u6587\u4EF6");
      }
      const binDir = path2.dirname(xelatexPath);
      const isWin = process.platform === "win32";
      const tlmgrPath = path2.join(binDir, isWin ? "tlmgr.bat" : "tlmgr");
      if (await isExecutableFile(tlmgrPath)) {
        this.state = {
          installing: true,
          stage: "packages",
          detail: "\u6B63\u5728\u5B89\u88C5\u4E2D\u6587\u4E0E\u8BD5\u5377\u6392\u7248\u5B8F\u5305\uFF08\u7EA6\u9700 1\u20132 \u5206\u949F\uFF09\u2026",
          percent: 72,
          error: null
        };
        const env = {
          ...process.env,
          PATH: `${binDir}${path2.delimiter}${process.env.PATH ?? ""}`
        };
        const tlmgrArgv = (args) => isWin ? [process.env.ComSpec || "cmd.exe", "/d", "/c", tlmgrPath, ...args] : [tlmgrPath, ...args];
        const repo = await pickReachableCtanMirror(signal);
        if (repo) {
          await runProcess(this.subprocess, tlmgrArgv(["option", "repository", repo]), {
            cwd: binDir,
            env,
            signal,
            timeoutMs: 3e4,
            check: false
          });
        }
        const installRes = await runProcess(this.subprocess, tlmgrArgv(["install", ...REQUIRED_TEX_PACKAGES]), {
          cwd: binDir,
          env,
          signal,
          timeoutMs: 42e4,
          check: false
        });
        if (installRes.exitCode !== 0) {
          if (repo) {
            await runProcess(this.subprocess, tlmgrArgv(["option", "repository", "ctan"]), {
              cwd: binDir,
              env,
              signal,
              timeoutMs: 3e4,
              check: false
            });
            const retry = await runProcess(this.subprocess, tlmgrArgv(["install", ...REQUIRED_TEX_PACKAGES]), {
              cwd: binDir,
              env,
              signal,
              timeoutMs: 42e4,
              check: false
            });
            if (retry.exitCode !== 0) {
              throw new Error(`\u5B8F\u5305\u5B89\u88C5\u672A\u5B8C\u5168\u6210\u529F\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\uFF08${(retry.stderr || retry.stdout).trim().slice(-240)}\uFF09`);
            }
          } else {
            throw new Error(`\u5B8F\u5305\u5B89\u88C5\u672A\u5B8C\u5168\u6210\u529F\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\uFF08${(installRes.stderr || installRes.stdout).trim().slice(-240)}\uFF09`);
          }
        }
      }
      await fs2.rm(tmpDir, { recursive: true, force: true }).catch(() => {
      });
      this.state = {
        installing: false,
        stage: "done",
        detail: "LaTeX \u73AF\u5883\u5DF2\u5C31\u7EEA",
        percent: 100,
        error: null
      };
      return this.detect("xelatex", signal);
    } catch (error) {
      await fs2.rm(tmpDir, { recursive: true, force: true }).catch(() => {
      });
      const message = error instanceof Error ? error.message : String(error);
      this.state = {
        installing: false,
        stage: "error",
        detail: "",
        percent: 0,
        error: message
      };
      throw error;
    }
  }
};
async function resolveTinyTexAsset(mirrorBaseUrl, signal) {
  let tag = FALLBACK_TINYTEX_TAG;
  try {
    const res = await fetch("https://api.github.com/repos/rstudio/tinytex-releases/releases/latest", {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "dsh-study" },
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(8e3)]) : AbortSignal.timeout(8e3)
    });
    if (res.ok) {
      const json2 = await res.json();
      if (typeof json2?.tag_name === "string" && /^v\d{4}\.\d{2}/.test(json2.tag_name)) {
        tag = json2.tag_name;
      }
    }
  } catch {
  }
  let name2;
  if (process.platform === "win32") {
    name2 = `TinyTeX-1-windows-${tag}.exe`;
  } else if (process.platform === "darwin") {
    name2 = `TinyTeX-1-darwin-${tag}.tar.xz`;
  } else {
    const arch = process.arch === "arm64" ? "arm64" : "x86_64";
    name2 = `TinyTeX-1-linux-${arch}-${tag}.tar.xz`;
  }
  const rawUrl = `https://github.com/rstudio/tinytex-releases/releases/download/${tag}/${name2}`;
  const url = mirrorBaseUrl ? `${mirrorBaseUrl.replace(/\/+$/, "")}/${rawUrl}` : rawUrl;
  return { tag, name: name2, url };
}
async function downloadWithProgress(url, destination, onProgress, signal) {
  const res = await fetch(url, {
    redirect: "follow",
    headers: { "User-Agent": "dsh-study" },
    signal
  });
  if (!res.ok || !res.body) {
    throw new Error(`\u4E0B\u8F7D TinyTeX \u5931\u8D25\uFF08HTTP ${res.status}\uFF09\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u8FDE\u63A5`);
  }
  const total = Number(res.headers.get("content-length") || 0);
  let loaded = 0;
  let lastEmit = 0;
  const readable = Readable.fromWeb(res.body);
  readable.on("data", (chunk) => {
    loaded += chunk.length;
    const now = Date.now();
    if (now - lastEmit > 250 || total > 0 && loaded >= total) {
      lastEmit = now;
      onProgress(loaded, total);
    }
  });
  await pipeline(readable, createWriteStream(destination));
}
async function pickReachableCtanMirror(signal) {
  for (const url of CTAN_MIRRORS) {
    try {
      const res = await fetch(`${url}/tlpkg/texlive.tlpdb.sha512`, {
        method: "HEAD",
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(4e3)]) : AbortSignal.timeout(4e3)
      });
      if (res.ok) return url;
    } catch {
    }
  }
  return null;
}
async function findSystemXelatex() {
  const home = os.homedir();
  const candidates = [];
  if (process.platform === "win32") {
    const appData = process.env.APPDATA || path2.join(home, "AppData", "Roaming");
    const localAppData = process.env.LOCALAPPDATA || path2.join(home, "AppData", "Local");
    candidates.push(
      path2.join(appData, "TinyTeX", "bin", "windows", "xelatex.exe"),
      path2.join(appData, "TinyTeX", "bin", "win32", "xelatex.exe")
    );
    for (const drive of ["C:", "D:", "E:", "F:"]) {
      const tlRoot = path2.join(drive, path2.sep, "texlive");
      try {
        const years = (await fs2.readdir(tlRoot)).filter((n) => /^20\d{2}$/.test(n)).sort().reverse();
        for (const y of years) {
          candidates.push(
            path2.join(tlRoot, y, "bin", "windows", "xelatex.exe"),
            path2.join(tlRoot, y, "bin", "win32", "xelatex.exe")
          );
        }
      } catch {
      }
    }
    candidates.push(
      path2.join(localAppData, "Programs", "MiKTeX", "miktex", "bin", "x64", "xelatex.exe"),
      path2.join("C:", path2.sep, "Program Files", "MiKTeX", "miktex", "bin", "x64", "xelatex.exe")
    );
  } else if (process.platform === "darwin") {
    candidates.push(
      path2.join(home, "Library", "TinyTeX", "bin", "universal-darwin", "xelatex"),
      "/Library/TeX/texbin/xelatex"
    );
    try {
      const years = (await fs2.readdir("/usr/local/texlive")).filter((n) => /^20\d{2}$/.test(n)).sort().reverse();
      for (const y of years) {
        candidates.push(`/usr/local/texlive/${y}/bin/universal-darwin/xelatex`);
      }
    } catch {
    }
  } else {
    candidates.push(
      path2.join(home, ".TinyTeX", "bin", "x86_64-linux", "xelatex"),
      path2.join(home, ".TinyTeX", "bin", "aarch64-linux", "xelatex"),
      "/usr/bin/xelatex",
      "/usr/local/bin/xelatex"
    );
  }
  for (const candidate of candidates) {
    if (await isExecutableFile(candidate)) return candidate;
  }
  return null;
}
async function isExecutableFile(filePath) {
  try {
    const stat = await fs2.stat(filePath);
    return stat.isFile();
  } catch {
    return false;
  }
}

// src/host/mistakes.js
import fs4 from "node:fs/promises";
import path4 from "node:path";
import { createHash, randomUUID as randomUUID2 } from "node:crypto";

// src/host/validation.js
import fs3 from "node:fs";
import path3 from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
var schemaDir = new URL("../../schemas/", import.meta.url);
var ajv = new Ajv2020({ allErrors: true, strict: false });
function readSchema(name2) {
  return JSON.parse(fs3.readFileSync(new URL(name2, schemaDir), "utf8"));
}
var manifestSchema = readSchema("manifest.schema.json");
var metaSchema = readSchema("meta.schema.json");
var questionSchema = readSchema("question.schema.json");
var taxonomySchema = readSchema("taxonomy.schema.json");
var validateManifest = ajv.compile(manifestSchema);
var validateMeta = ajv.compile(metaSchema);
var validateQuestion = ajv.compile(questionSchema);
var validateTaxonomy = ajv.compile(taxonomySchema);
function describeErrors(validate) {
  return (validate.errors ?? []).map((error) => `${error.instancePath || "/"} ${error.message}`).join("; ");
}
function assertManifest(value) {
  if (!validateManifest(value)) throw new Error(`Invalid manifest.json: ${describeErrors(validateManifest)}`);
  const codes = /* @__PURE__ */ new Set();
  for (const course of value.courses) {
    if (codes.has(course.code)) throw new Error(`Duplicate course code in manifest: ${course.code}`);
    codes.add(course.code);
    for (const field of ["meta", "taxonomy", "questions"]) assertSafeRelative(course.paths[field]);
  }
  return value;
}
function assertMeta(value, courseCode) {
  if (!validateMeta(value)) throw new Error(`Invalid meta.json: ${describeErrors(validateMeta)}`);
  if (courseCode && value.code !== courseCode) {
    throw new Error(`Meta course ${value.code} does not match ${courseCode}`);
  }
  assertSafeRelative(value.files.questions);
  assertSafeRelative(value.files.taxonomy);
  return value;
}
function assertQuestion(value, courseCode) {
  if (!validateQuestion(value)) throw new Error(`Invalid question ${value?.id ?? "(unknown)"}: ${describeErrors(validateQuestion)}`);
  if (courseCode && value.course_code !== courseCode) {
    throw new Error(`Question ${value.id} belongs to ${value.course_code}, expected ${courseCode}`);
  }
  return value;
}
function assertTaxonomy(value, courseCode) {
  if (!validateTaxonomy(value)) throw new Error(`Invalid taxonomy.json: ${describeErrors(validateTaxonomy)}`);
  if (courseCode && value.course_code !== courseCode) {
    throw new Error(`Taxonomy course ${value.course_code} does not match ${courseCode}`);
  }
  const ids = /* @__PURE__ */ new Set();
  for (const node of value.nodes) {
    if (ids.has(node.id)) throw new Error(`Duplicate taxonomy node: ${node.id}`);
    if (node.parent_id && !ids.has(node.parent_id)) {
      throw new Error(`Taxonomy node ${node.id} references a missing or later parent ${node.parent_id}`);
    }
    ids.add(node.id);
  }
  return value;
}
function assertSafeRelative(value) {
  if (typeof value !== "string" || !value || value.includes("\\") || path3.posix.isAbsolute(value)) {
    throw new Error(`Unsafe manifest path: ${String(value)}`);
  }
  const parts = value.split("/");
  if (parts.some((part) => part === ".." || part === "." || part === "")) {
    throw new Error(`Unsafe manifest path: ${value}`);
  }
  return value;
}
function safeChild(root, relative) {
  assertSafeRelative(relative);
  const resolvedRoot = path3.resolve(root);
  const resolved = path3.resolve(resolvedRoot, ...relative.split("/"));
  if (!resolved.startsWith(resolvedRoot + path3.sep)) throw new Error(`Path escapes source root: ${relative}`);
  return resolved;
}

// src/host/mistakes.js
var DAY_MS = 864e5;
var ratings = /* @__PURE__ */ new Set(["again", "hard", "good", "easy"]);
function nowIso() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
function addDays(date, days) {
  return new Date(new Date(date).getTime() + days * DAY_MS).toISOString();
}
function clampEase(value) {
  return Math.min(3, Math.max(1.3, value));
}
var MistakeService = class {
  constructor({ db, dataDir }) {
    this.db = db;
    this.dataDir = dataDir;
    this.drafts = path4.join(dataDir, "personal", "drafts");
  }
  mark({ source_id, question_id, error_tags = [], wrong_attempt_md = "", reflection_md = "" }) {
    const question2 = getQuestion(this.db, source_id, question_id);
    if (!question2) throw new Error(`Question ${source_id}/${question_id} is not installed`);
    const now = nowIso();
    const prior = this.db.prepare("SELECT * FROM mistakes WHERE source_id=? AND question_id=?").get(source_id, question_id);
    if (!prior) {
      const mistakeId = randomUUID2();
      this.db.prepare(`
        INSERT INTO mistakes(mistake_id,source_id,course_code,question_id,status,wrong_count,
          interval_days,next_review_at,last_wrong_at,error_tags_json,wrong_attempt_md,
          reflection_md,question_snapshot_json,created_at,updated_at)
        VALUES(?,?,?,?, 'unmastered',1,1,?,?,?,?,?,?,?,?)
      `).run(
        mistakeId,
        source_id,
        question2.course_code,
        question_id,
        addDays(now, 1),
        now,
        JSON.stringify([...new Set(error_tags)]),
        wrong_attempt_md,
        reflection_md,
        JSON.stringify(question2),
        now,
        now
      );
      return this.get(mistakeId);
    }
    this.db.prepare(`
      UPDATE mistakes SET status='unmastered', wrong_count=wrong_count+1, interval_days=1,
        next_review_at=?, last_wrong_at=?, error_tags_json=?, wrong_attempt_md=?,
        reflection_md=?, updated_at=? WHERE mistake_id=?
    `).run(
      addDays(now, 1),
      now,
      JSON.stringify([...new Set(error_tags)]),
      wrong_attempt_md,
      reflection_md,
      now,
      prior.mistake_id
    );
    return this.get(prior.mistake_id);
  }
  draft(input) {
    const question2 = structuredClone(input.question);
    assertCourseCode(question2.course_code);
    const date = nowIso().slice(0, 10).replaceAll("-", "");
    question2.id = `${question2.course_code}-personal-${date}-${randomUUID2().slice(0, 8)}`;
    question2.tags.kp_ids = [...new Set(question2.tags.kp_ids?.length ? question2.tags.kp_ids : ["personal-general"])];
    question2.source.kind = "notes";
    question2.source.batch = "personal_mistakes";
    question2.source.ref ||= "User-confirmed personal mistake";
    question2.source.rights = "original";
    assertQuestion(question2);
    const now = nowIso();
    const draftId = randomUUID2();
    const draft = {
      draft_id: draftId,
      question: question2,
      error_tags: [...new Set(input.error_tags ?? [])],
      wrong_attempt_md: String(input.wrong_attempt_md ?? ""),
      reflection_md: String(input.reflection_md ?? ""),
      created_at: now
    };
    this.db.prepare(`
      INSERT INTO mistake_drafts(draft_id,question_json,error_tags_json,wrong_attempt_md,reflection_md,created_at)
      VALUES(?,?,?,?,?,?)
    `).run(
      draftId,
      JSON.stringify(question2),
      JSON.stringify(draft.error_tags),
      draft.wrong_attempt_md,
      draft.reflection_md,
      now
    );
    return draft;
  }
  dismissDraft(draftId) {
    return this.db.prepare("DELETE FROM mistake_drafts WHERE draft_id=?").run(draftId).changes > 0;
  }
  listDrafts() {
    return this.db.prepare("SELECT * FROM mistake_drafts ORDER BY created_at").all().map((row) => ({
      draft_id: row.draft_id,
      question: JSON.parse(row.question_json),
      error_tags: JSON.parse(row.error_tags_json),
      wrong_attempt_md: row.wrong_attempt_md,
      reflection_md: row.reflection_md,
      created_at: row.created_at
    }));
  }
  async commit(draftId, signal) {
    const row = this.db.prepare("SELECT * FROM mistake_drafts WHERE draft_id=?").get(draftId);
    if (!row) throw new Error(`Unknown or already committed draft ${draftId}`);
    const question2 = JSON.parse(row.question_json);
    assertQuestion(question2);
    assertCourseCode(question2.course_code);
    const dataDir = path4.join(this.dataDir, "personal", "courses", question2.course_code);
    await fs4.mkdir(dataDir, { recursive: true });
    if (signal?.aborted) throw signal.reason ?? new Error("Commit was cancelled");
    const manifestPath = path4.join(this.dataDir, "personal", "manifest.json");
    const coursePath = path4.join(this.dataDir, "personal", "courses", question2.course_code);
    const questionPath = path4.join(coursePath, "questions.jsonl");
    const taxonomyPath = path4.join(coursePath, "taxonomy.json");
    const metaPath = path4.join(coursePath, "meta.json");
    let manifest = await fs4.readFile(manifestPath, "utf8").then(JSON.parse, () => null);
    let meta = await fs4.readFile(metaPath, "utf8").then(JSON.parse, () => null);
    let taxonomy = await fs4.readFile(taxonomyPath, "utf8").then(JSON.parse, () => null);
    const existingQuestions = await fs4.readFile(questionPath, "utf8").then((content) => content.split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line)), () => []);
    const known = new Set(taxonomy?.nodes.map((node) => node.id) ?? []);
    for (const kpId of question2.tags.kp_ids) {
      if (known.has(kpId)) continue;
      taxonomy ??= { schema_version: "1.0", course_code: question2.course_code, nodes: [] };
      taxonomy.nodes.push({
        id: kpId,
        parent_id: null,
        level: 1,
        name: question2.tags.keywords[0] ?? kpId,
        chapter_ref: null
      });
      known.add(kpId);
    }
    existingQuestions.push(question2);
    const now = nowIso();
    const questionText = `${existingQuestions.map((item) => JSON.stringify(item)).join("\n")}
`;
    const nextTaxonomyText = `${JSON.stringify(taxonomy, null, 2)}
`;
    const nextMeta = buildCourseMeta(
      meta,
      question2.course_code,
      taxonomy,
      existingQuestions,
      Buffer.from(questionText),
      Buffer.from(nextTaxonomyText)
    );
    assertMeta(nextMeta, question2.course_code);
    const nextMetaText = `${JSON.stringify(nextMeta, null, 2)}
`;
    const nextManifest = updateManifest(
      manifest,
      question2.course_code,
      nextMeta,
      taxonomy,
      existingQuestions,
      Buffer.from(nextMetaText),
      Buffer.from(nextTaxonomyText),
      Buffer.from(questionText),
      now
    );
    const nextManifestText = `${JSON.stringify(nextManifest, null, 2)}
`;
    const temporary = `.stage-${draftId}`;
    const writes = [
      [path4.join(coursePath, "questions.jsonl"), `${questionPath}.${temporary}`, questionText],
      [taxonomyPath, `${taxonomyPath}.${temporary}`, nextTaxonomyText],
      [metaPath, `${metaPath}.${temporary}`, nextMetaText],
      [manifestPath, `${manifestPath}.${temporary}`, nextManifestText]
    ];
    try {
      await Promise.all(writes.map(([, temp, content]) => fs4.writeFile(temp, content, "utf8")));
      const restoreFiles = await replaceFiles(writes, draftId);
      try {
        transaction(this.db, () => {
          let source = this.db.prepare("SELECT source_id FROM sources WHERE source_id=?").get("local-personal");
          if (!source) {
            this.db.prepare(`INSERT INTO sources(source_id,name,transport,location,created_at) VALUES(?,?,?,?,?)`).run("local-personal", "Personal mistakes", "personal", path4.join(this.dataDir, "personal"), now);
          }
          const courseRow = this.db.prepare("SELECT code FROM courses WHERE source_id=? AND code=?").get("local-personal", question2.course_code);
          if (!courseRow) {
            this.db.prepare(`
            INSERT INTO courses(source_id,code,name,name_en,department,category,description,total_questions,
              meta_json,installed,installed_at)
            VALUES('local-personal',?,?,?,?,?,?,?,?,1,?)
          `).run(
              question2.course_code,
              nextMeta.name,
              nextMeta.name_en,
              nextMeta.department,
              nextMeta.category,
              nextMeta.description,
              existingQuestions.length,
              JSON.stringify(nextMeta),
              now
            );
          } else {
            this.db.prepare(`UPDATE courses SET total_questions=?,meta_json=?,installed=1,installed_at=?
            WHERE source_id='local-personal' AND code=?`).run(existingQuestions.length, JSON.stringify(nextMeta), now, question2.course_code);
          }
          this.db.prepare("DELETE FROM taxonomy WHERE source_id=? AND course_code=?").run("local-personal", question2.course_code);
          const addNode = this.db.prepare(`
          INSERT INTO taxonomy(source_id,course_code,kp_id,parent_id,level,name,chapter_ref) VALUES(?,?,?,?,?,?,?)
        `);
          for (const node of taxonomy.nodes) {
            addNode.run(
              "local-personal",
              question2.course_code,
              node.id,
              node.parent_id,
              node.level,
              node.name,
              node.chapter_ref
            );
          }
          upsertQuestion(this.db, "local-personal", question2);
          const mistakeId = randomUUID2();
          this.db.prepare(`
          INSERT INTO mistakes(mistake_id,source_id,course_code,question_id,status,wrong_count,
            interval_days,next_review_at,last_wrong_at,error_tags_json,wrong_attempt_md,
            reflection_md,question_snapshot_json,created_at,updated_at)
          VALUES(?,?,?,?,'unmastered',1,1,?,?,?,?,?,?,?,?)
        `).run(
            mistakeId,
            "local-personal",
            question2.course_code,
            question2.id,
            addDays(now, 1),
            now,
            row.error_tags_json,
            row.wrong_attempt_md,
            row.reflection_md,
            JSON.stringify(question2),
            now,
            now
          );
          this.db.prepare("DELETE FROM mistake_drafts WHERE draft_id=?").run(draftId);
        });
        await restoreFiles(true);
      } catch (error) {
        await restoreFiles(false);
        throw error;
      }
    } catch (error) {
      await Promise.all(writes.map(([, temp]) => fs4.rm(temp, { force: true }).catch(() => {
      })));
      throw error;
    }
    return { question_id: question2.id, source_id: "local-personal", mistake: this.list({ source_id: "local-personal" }).find((item) => item.question_id === question2.id) };
  }
  list({ source_id, course_code, status, dueOnly = false, now = nowIso() } = {}) {
    const where = [];
    const params = [];
    if (source_id) {
      where.push("m.source_id=?");
      params.push(source_id);
    }
    if (course_code) {
      where.push("m.course_code=?");
      params.push(course_code);
    }
    if (status) {
      where.push("m.status=?");
      params.push(status);
    }
    if (dueOnly) {
      where.push("m.next_review_at<=?");
      params.push(now);
    }
    return this.db.prepare(`
      SELECT m.*, q.raw_json FROM mistakes m
      LEFT JOIN questions q ON q.source_id=m.source_id AND q.id=m.question_id
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY m.next_review_at, m.wrong_count DESC, m.last_wrong_at DESC
    `).all(...params).map((row) => ({
      ...row,
      error_tags: JSON.parse(row.error_tags_json),
      question: row.raw_json ? JSON.parse(row.raw_json) : JSON.parse(row.question_snapshot_json),
      error_tags_json: void 0,
      question_snapshot_json: void 0,
      raw_json: void 0
    }));
  }
  get(mistakeId) {
    return this.list().find((row) => row.mistake_id === mistakeId) ?? null;
  }
  delete(mistakeId) {
    return this.db.prepare("DELETE FROM mistakes WHERE mistake_id=?").run(mistakeId).changes > 0;
  }
  update({ mistake_id, error_tags, wrong_attempt_md, reflection_md }) {
    const prior = this.db.prepare("SELECT * FROM mistakes WHERE mistake_id=?").get(mistake_id);
    if (!prior) throw new Error("\u672A\u627E\u5230\u8BE5\u9519\u9898\u8BB0\u5F55");
    const now = nowIso();
    this.db.prepare(`
      UPDATE mistakes SET error_tags_json=?, wrong_attempt_md=?, reflection_md=?, updated_at=?
      WHERE mistake_id=?
    `).run(
      error_tags !== void 0 ? JSON.stringify([...new Set(error_tags)]) : prior.error_tags_json,
      wrong_attempt_md !== void 0 ? String(wrong_attempt_md) : prior.wrong_attempt_md,
      reflection_md !== void 0 ? String(reflection_md) : prior.reflection_md,
      now,
      mistake_id
    );
    return this.get(mistake_id);
  }
  review({ mistake_id, rating, note_md = "" }) {
    if (!ratings.has(rating)) throw new Error(`Rating must be one of ${[...ratings].join(", ")}`);
    const mistake = this.db.prepare("SELECT * FROM mistakes WHERE mistake_id=?").get(mistake_id);
    if (!mistake) throw new Error(`Unknown mistake: ${mistake_id}`);
    const next = scheduleReview(mistake, rating);
    const now = nowIso();
    transaction(this.db, () => {
      this.db.prepare(`
        UPDATE mistakes SET status=?, review_count=review_count+1, ease_factor=?, interval_days=?,
          next_review_at=?, last_reviewed_at=?, updated_at=? WHERE mistake_id=?
      `).run(
        next.status,
        next.ease_factor,
        next.interval_days,
        addDays(now, next.interval_days),
        now,
        now,
        mistake_id
      );
      this.db.prepare(`
        INSERT INTO mistake_reviews(review_id,mistake_id,rating,note_md,reviewed_at) VALUES(?,?,?,?,?)
      `).run(randomUUID2(), mistake_id, rating, String(note_md), now);
    });
    return this.get(mistake_id);
  }
  assembleMistakes({ course_codes = [], count = 10, original_redo_ratio = 0.4, seed = Date.now(), ...options } = {}) {
    const now = nowIso();
    const mistakes = this.list({ dueOnly: false }).filter((row) => (!course_codes.length || course_codes.includes(row.course_code)) && (!options.mistake_ids?.length || options.mistake_ids.includes(row.mistake_id)));
    const ranked = shuffle(mistakes, Number(seed)).sort((left, right) => Number(Date.parse(right.next_review_at) <= Date.parse(now)) - Number(Date.parse(left.next_review_at) <= Date.parse(now)) || Number(right.status === "unmastered") - Number(left.status === "unmastered") || right.wrong_count - left.wrong_count || right.last_wrong_at.localeCompare(left.last_wrong_at));
    const target = Math.max(1, Math.min(500, Math.trunc(Number(count) || 10)));
    const selected = ranked.slice(0, target);
    const originals = selected.slice(0, Math.round(target * Math.min(1, Math.max(0, original_redo_ratio))));
    const selectedKeys = new Set(selected.map((item) => `${item.source_id}\0${item.question_id}`));
    const related = [];
    for (const mistake of options.include_similar === false ? [] : selected) {
      for (const kpId of mistake.question.tags.kp_ids) {
        const rows = this.db.prepare(`
          SELECT DISTINCT q.source_id, q.id, q.raw_json
          FROM questions q JOIN question_kp kp ON kp.source_id=q.source_id AND kp.question_id=q.id
          WHERE kp.kp_id=? AND q.course_code=? AND NOT(q.source_id=? AND q.id=?)
            AND (?=0 OR q.quarantined=0)
          ORDER BY q.answer_origin='official' DESC, q.difficulty, q.id
          LIMIT 5
        `).all(
          kpId,
          mistake.course_code,
          mistake.source_id,
          mistake.question_id,
          options.exclude_quarantined === false ? 0 : 1
        );
        for (const row of rows) {
          const key = `${row.source_id}\0${row.id}`;
          if (selectedKeys.has(key) || related.some((item) => item.key === key)) continue;
          related.push({ key, source_id: row.source_id, question: JSON.parse(row.raw_json), is_original_redo: false });
        }
      }
    }
    const items = [
      ...originals.map((item) => ({
        source_id: item.source_id,
        question: item.question,
        mistake_id: item.mistake_id,
        is_original_redo: true,
        comment_md: [item.error_tags?.length ? `\u9519\u56E0\uFF1A${item.error_tags.join("\u3001")}` : "", item.reflection_md].filter(Boolean).join("\uFF1B") || null
      })),
      ...related
    ].slice(0, target);
    const courseNames = course_codes.map((code) => {
      const row = this.db.prepare("SELECT name FROM courses WHERE code=? ORDER BY installed DESC LIMIT 1").get(code);
      return row?.name || code;
    });
    const defaultTitle = courseNames.length ? `\u300A${courseNames.join("\u3001")}\u300B\u9519\u9898\u5DE9\u56FA\u5377` : "\u9519\u9898\u5DE9\u56FA\u5377";
    const paper = this.savePaper({
      mode: "mistake",
      title: String(options.title ?? "").trim() || defaultTitle,
      course_codes,
      items,
      config: { count: target, original_redo_ratio, seed, allow_ai_variants: false }
    });
    return {
      ...paper,
      gaps: paper.assembled < target ? [{ requested: target, assembled: paper.assembled, missing: target - paper.assembled }] : []
    };
  }
};
function scheduleReview(mistake, rating) {
  const nextCount = mistake.review_count + 1;
  let ease = mistake.ease_factor;
  let interval = mistake.interval_days;
  let status = "reviewing";
  if (rating === "again") {
    interval = 1;
    ease = clampEase(ease - 0.2);
    status = "unmastered";
  } else if (rating === "hard") {
    interval = Math.max(1, Math.round(interval * 1.2));
    ease = clampEase(ease - 0.15);
  } else if (rating === "good") {
    interval = nextCount === 1 ? 1 : nextCount === 2 ? 3 : Math.round(interval * ease);
    status = nextCount >= 2 ? "mastered" : "reviewing";
  } else {
    interval = Math.max(4, Math.round(interval * ease * 1.3));
    ease = clampEase(ease + 0.15);
    status = "mastered";
  }
  return { status, interval_days: interval, ease_factor: ease };
}
function updateManifest(manifest, code, meta, taxonomy, questions, metaBytes, taxonomyBytes, questionBytes, now) {
  const course = {
    code,
    name: meta.name,
    name_en: meta.name_en,
    department: meta.department,
    category: meta.category,
    total: questions.length,
    quarantined: questions.filter((question2) => question2.quality.quarantined).length,
    by_origin: Object.fromEntries(["official", "community", "ai"].map((origin) => [
      origin,
      questions.filter((question2) => question2.answer.origin === origin).length
    ])),
    exam_years: [...new Set(questions.map((question2) => question2.source.year).filter(Number.isInteger))].sort(),
    paths: {
      meta: `courses/${code}/meta.json`,
      taxonomy: `courses/${code}/taxonomy.json`,
      questions: `courses/${code}/questions.jsonl`
    },
    sha256: {
      meta: digest(metaBytes),
      taxonomy: digest(taxonomyBytes),
      questions: digest(questionBytes)
    }
  };
  const courses = (manifest?.courses ?? []).filter((item) => item.code !== code);
  courses.push(course);
  const questionCount = courses.reduce((total, item) => total + item.total, 0);
  return {
    name: "Local personal questions",
    schema_version: "1.0",
    data_version: now,
    updated_at: now,
    repository: "local-personal",
    asset_base_url: null,
    license: { code_and_schema: "MIT", question_content: "original" },
    stats: {
      courses: courses.length,
      questions: questionCount,
      quarantined: courses.reduce((total, item) => total + item.quarantined, 0),
      by_origin: Object.fromEntries(["official", "community", "ai"].map((origin) => [
        origin,
        courses.reduce((total, item) => total + item.by_origin[origin], 0)
      ]))
    },
    courses
  };
}
function buildCourseMeta(previous, code, taxonomy, questions, questionBytes, taxonomyBytes) {
  const byOrigin = Object.fromEntries(["official", "community", "ai"].map((origin) => [
    origin,
    questions.filter((item) => item.answer.origin === origin).length
  ]));
  const byType = Object.fromEntries([...new Set(questions.map((item) => item.type))].map((type) => [type, questions.filter((item) => item.type === type).length]));
  const byDifficulty = Object.fromEntries([1, 2, 3, 4, 5].map((level) => [
    String(level),
    questions.filter((item) => item.tags.difficulty === level).length
  ]));
  const batches = [...new Map(questions.map((item) => [item.source.batch, item])).entries()].map(([id, item]) => ({
    id,
    count: questions.filter((question2) => question2.source.batch === id).length,
    rights: item.source.rights,
    description: item.source.ref
  }));
  return {
    schema_version: "1.0",
    code,
    name: previous?.name ?? code,
    name_en: previous?.name_en ?? code,
    department: previous?.department ?? "",
    category: previous?.category ?? "personal",
    description: previous?.description ?? "User-confirmed personal mistakes",
    stats: {
      total: questions.length,
      quarantined: questions.filter((item) => item.quality.quarantined).length,
      taxonomy_nodes: taxonomy.nodes.length,
      by_origin: byOrigin,
      by_type: byType,
      by_difficulty: byDifficulty,
      exam_years: [...new Set(questions.map((item) => item.source.year).filter(Number.isInteger))].sort()
    },
    batches,
    known_notes: previous?.known_notes ?? [],
    files: {
      questions: `courses/${code}/questions.jsonl`,
      taxonomy: `courses/${code}/taxonomy.json`
    },
    sha256: {
      questions: digest(questionBytes),
      taxonomy: digest(taxonomyBytes)
    }
  };
}
async function replaceFiles(writes, token) {
  const backups = [];
  try {
    for (const [target, temporary] of writes) {
      const backup = `${target}.${token}.bak`;
      const existed = await fs4.stat(target).then(() => true, () => false);
      if (existed) await fs4.rename(target, backup);
      backups.push({ target, backup, existed, temporary });
      await fs4.rename(temporary, target);
    }
  } catch (error) {
    await restore(backups, false);
    throw error;
  }
  return (committed) => restore(backups, committed);
}
async function restore(backups, committed) {
  for (const entry of [...backups].reverse()) {
    if (committed) {
      if (entry.existed) await fs4.rm(entry.backup, { force: true });
      continue;
    }
    await fs4.rm(entry.target, { force: true });
    if (entry.existed) await fs4.rename(entry.backup, entry.target);
  }
}
function digest(value) {
  return createHash("sha256").update(value).digest("hex");
}
function assertCourseCode(code) {
  if (typeof code !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(code)) {
    throw new Error("course_code must be 1-64 URL-safe characters");
  }
}
function shuffle(values, seed) {
  const result = [...values];
  let state = seed >>> 0;
  const random = () => {
    state = state * 1664525 + 1013904223 >>> 0;
    return state / 4294967296;
  };
  for (let index = result.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}
MistakeService.prototype.savePaper = function savePaper({ mode, title, course_codes, items, config }) {
  const now = nowIso();
  const paperId = randomUUID2();
  transaction(this.db, () => {
    this.db.prepare(`
      INSERT INTO papers(paper_id,title,mode,course_codes_json,header_meta_json,config_json,created_at,updated_at)
      VALUES(?,?,?,?,?,?,?,?)
    `).run(
      paperId,
      title,
      mode,
      JSON.stringify(course_codes),
      JSON.stringify({}),
      JSON.stringify(config),
      now,
      now
    );
    const add = this.db.prepare(`
      INSERT INTO paper_items(paper_id,seq,section_index,section_title,sub_seq,source_id,
        question_id,score,is_original_redo,is_ai_variant,comment_md,question_snapshot_json)
      VALUES(?,?,?,?,?,?,?,?,?,0,?,?)
    `);
    const typeName = (type) => ({ single: "\u5355\u9879\u9009\u62E9\u9898", multi: "\u591A\u9879\u9009\u62E9\u9898", blank: "\u586B\u7A7A\u9898", solve: "\u8BA1\u7B97\u4E0E\u89E3\u7B54\u9898", proof: "\u8BC1\u660E\u9898" })[type] ?? "\u89E3\u7B54\u9898";
    const typeOrder = { single: 0, multi: 1, blank: 2, solve: 3, proof: 4 };
    const ordered = [...items].sort((a, b) => (typeOrder[a.question.type] ?? 3) - (typeOrder[b.question.type] ?? 3));
    ordered.forEach((item, index) => add.run(
      paperId,
      index + 1,
      typeOrder[item.question.type] ?? 3,
      typeName(item.question.type),
      index + 1,
      item.source_id,
      item.question.id,
      10,
      item.is_original_redo ? 1 : 0,
      item.comment_md ?? null,
      JSON.stringify(item.question)
    ));
  });
  return { paper_id: paperId, title, mode, requested: config.count, assembled: items.length, items };
};

// src/host/papers.js
import { randomUUID as randomUUID3 } from "node:crypto";
var PaperService = class {
  constructor({ db, allowAiVariants = false, excludeQuarantined = true }) {
    this.db = db;
    this.allowAiVariants = allowAiVariants;
    this.excludeQuarantined = excludeQuarantined;
  }
  assemble(config = {}) {
    const mode = config.mode === "topic" ? "topic" : "exam";
    const requested = Math.max(1, Math.min(500, Math.trunc(Number(config.count) || 10)));
    const rng = createRandom(config.seed ?? Date.now());
    const used = /* @__PURE__ */ new Set();
    const defaultGrouped = !Array.isArray(config.sections) || !config.sections.length;
    const sections = Array.isArray(config.sections) && config.sections.length ? config.sections.map((section, index) => ({
      title: String(section.title ?? `\u7B2C ${index + 1} \u90E8\u5206`),
      count: Math.max(0, Math.min(200, Math.trunc(Number(section.count) || 0))),
      score: Number(section.score) > 0 ? Number(section.score) : 10,
      filters: { ...config, ...section.filters }
    })) : [{ title: "", count: requested, score: Number(config.score) > 0 ? Number(config.score) : 10, filters: config }];
    const items = [];
    const gaps = [];
    for (const [sectionIndex, section] of sections.entries()) {
      const candidates = this.candidates(section.filters, config);
      shuffle2(candidates, rng);
      const chosen = candidates.filter((item) => !used.has(`${item.source_id}\0${item.question.id}`)).slice(0, section.count);
      if (defaultGrouped) {
        const order = { single: 1, multi: 2, blank: 3, solve: 4, proof: 5 };
        chosen.sort((a, b) => (order[a.question.type] ?? 9) - (order[b.question.type] ?? 9));
      }
      for (const item of chosen) {
        used.add(`${item.source_id}\0${item.question.id}`);
        items.push({
          ...item,
          section_index: defaultGrouped ? { single: 0, multi: 1, blank: 2, solve: 3, proof: 4 }[item.question.type] ?? 3 : sectionIndex,
          section_title: section.title || sectionTitleForType(item.question.type),
          score: section.score
        });
      }
      if (chosen.length < section.count) {
        gaps.push({
          section: section.title || "\u5168\u90E8\u9898\u76EE",
          requested: section.count,
          available: candidates.length,
          missing: section.count - chosen.length,
          suggestions: relaxationSuggestions(section.filters)
        });
      }
    }
    const courseCodes = config.course_codes ?? [];
    const courseLabel = this.courseNamesLabel(courseCodes);
    const fallbackTitle = courseLabel ? `\u300A${courseLabel}\u300B${mode === "topic" ? "\u4E13\u9898\u7EC3\u4E60\u5377" : "\u6A21\u62DF\u8BD5\u5377"}` : mode === "topic" ? "\u4E13\u9898\u7EC3\u4E60\u5377" : "\u7EFC\u5408\u6A21\u62DF\u8BD5\u5377";
    const result = this.save({
      mode,
      title: String(config.title ?? "").trim() || fallbackTitle,
      courseCodes,
      config: {
        ...config,
        mode,
        seed: config.seed ?? null,
        gaps,
        allow_ai_variants: false
      },
      items
    });
    return { ...result, gaps };
  }
  assembleFromKeys({ title, mode = "exam", items: requestedItems = [] } = {}) {
    if (!Array.isArray(requestedItems) || !requestedItems.length) {
      throw new Error("\u8BF7\u81F3\u5C11\u9009\u62E9\u4E00\u9053\u9898\u76EE");
    }
    const resolved = [];
    const courseCodes = /* @__PURE__ */ new Set();
    const order = { single: 1, multi: 2, blank: 3, solve: 4, proof: 5 };
    for (const entry of requestedItems) {
      const row = this.db.prepare("SELECT source_id, id, raw_json FROM questions WHERE source_id=? AND id=?").get(entry.source_id, entry.question_id);
      if (!row) continue;
      const question2 = JSON.parse(row.raw_json);
      courseCodes.add(question2.course_code);
      resolved.push({
        source_id: row.source_id,
        question: question2,
        score: Number(entry.score) > 0 ? Number(entry.score) : 10,
        section_index: { single: 0, multi: 1, blank: 2, solve: 3, proof: 4 }[question2.type] ?? 3,
        section_title: entry.section_title || sectionTitleForType(question2.type),
        comment_md: entry.comment_md ?? null,
        is_original_redo: Boolean(entry.is_original_redo),
        is_ai_variant: Boolean(entry.is_ai_variant)
      });
    }
    if (!resolved.length) throw new Error("\u6240\u9009\u9898\u76EE\u4E0D\u5B58\u5728\u6216\u5DF2\u88AB\u79FB\u9664");
    resolved.sort((a, b) => (order[a.question.type] ?? 9) - (order[b.question.type] ?? 9));
    const codes = [...courseCodes];
    const courseLabel = this.courseNamesLabel(codes);
    return this.save({
      mode,
      title: String(title ?? "").trim() || (courseLabel ? `\u300A${courseLabel}\u300B\u81EA\u9009\u7EC3\u4E60\u5377` : "\u81EA\u9009\u7EC3\u4E60\u5377"),
      courseCodes: codes,
      config: { mode, custom: true, allow_ai_variants: false },
      items: resolved
    });
  }
  courseNamesLabel(courseCodes = []) {
    if (!courseCodes.length) return "";
    const names = courseCodes.map((code) => {
      const row = this.db.prepare("SELECT name FROM courses WHERE code=? ORDER BY installed DESC LIMIT 1").get(code);
      return row?.name || code;
    });
    return names.join("\u3001");
  }
  taxonomyList(courseCodes = []) {
    const filter = courseCodes.length ? `WHERE course_code IN (${courseCodes.map(() => "?").join(",")})` : "";
    const rows = this.db.prepare(`
      SELECT DISTINCT course_code, kp_id, parent_id, level, name, chapter_ref
      FROM taxonomy ${filter}
      ORDER BY course_code, level, kp_id
    `).all(...courseCodes);
    const countFilter = courseCodes.length ? `WHERE q.course_code IN (${courseCodes.map(() => "?").join(",")}) AND q.quarantined=0` : "WHERE q.quarantined=0";
    const directRows = this.db.prepare(`
      SELECT q.course_code, kp.kp_id, COUNT(DISTINCT q.source_id || char(0) || q.id) AS cnt
      FROM question_kp kp
      JOIN questions q ON q.source_id=kp.source_id AND q.id=kp.question_id
      ${countFilter}
      GROUP BY q.course_code, kp.kp_id
    `).all(...courseCodes);
    const directMap = new Map(directRows.map((r) => [`${r.course_code}\0${r.kp_id}`, Number(r.cnt || 0)]));
    const childrenMap = /* @__PURE__ */ new Map();
    for (const row of rows) {
      const parentKey = `${row.course_code}\0${row.parent_id ?? ""}`;
      const list = childrenMap.get(parentKey) ?? [];
      list.push(row);
      childrenMap.set(parentKey, list);
    }
    const totalCache = /* @__PURE__ */ new Map();
    const computeTotal = (row) => {
      const key = `${row.course_code}\0${row.kp_id}`;
      if (totalCache.has(key)) return totalCache.get(key);
      let sum = directMap.get(key) ?? 0;
      for (const child of childrenMap.get(key) ?? []) sum += computeTotal(child);
      totalCache.set(key, sum);
      return sum;
    };
    return rows.map((row) => ({
      ...row,
      question_count: computeTotal(row)
    }));
  }
  updateComments(paperId, comments = []) {
    const paper = this.db.prepare("SELECT paper_id FROM papers WHERE paper_id=?").get(paperId);
    if (!paper) throw new Error("\u672A\u627E\u5230\u6307\u5B9A\u8BD5\u5377");
    const stmt = this.db.prepare("UPDATE paper_items SET comment_md=? WHERE paper_id=? AND seq=?");
    transaction(this.db, () => {
      for (const entry of comments) {
        stmt.run(String(entry.comment_md ?? "").trim() || null, paperId, Number(entry.seq));
      }
      this.db.prepare("UPDATE papers SET updated_at=? WHERE paper_id=?").run((/* @__PURE__ */ new Date()).toISOString(), paperId);
    });
    return this.get(paperId);
  }
  deletePaper(paperId) {
    return this.db.prepare("DELETE FROM papers WHERE paper_id=?").run(paperId).changes > 0;
  }
  candidates(filters = {}, config = {}) {
    const where = [];
    const params = [];
    const addIn = (column, values) => {
      if (values?.length) {
        where.push(`${column} IN (${values.map(() => "?").join(",")})`);
        params.push(...values);
      }
    };
    addIn("q.source_id", filters.source_ids ?? config.source_ids);
    addIn("q.course_code", filters.course_codes ?? config.course_codes);
    addIn("q.type", filters.types);
    addIn("q.answer_origin", filters.answer_origins);
    addIn("q.source_kind", filters.source_kinds);
    addIn("q.source_exam_kind", filters.exam_kinds);
    if ((filters.exclude_quarantined ?? config.exclude_quarantined ?? this.excludeQuarantined) !== false) {
      where.push("q.quarantined=0");
    }
    if (Array.isArray(filters.exclude_batches) && filters.exclude_batches.length) {
      where.push(`q.source_batch NOT IN (${filters.exclude_batches.map(() => "?").join(",")})`);
      params.push(...filters.exclude_batches);
    }
    if (Number.isInteger(filters.difficulty_min)) {
      where.push("q.difficulty>=?");
      params.push(filters.difficulty_min);
    }
    if (Number.isInteger(filters.difficulty_max)) {
      where.push("q.difficulty<=?");
      params.push(filters.difficulty_max);
    }
    if (Number.isInteger(filters.year_from)) {
      where.push("q.source_year>=?");
      params.push(filters.year_from);
    }
    if (Number.isInteger(filters.year_to)) {
      where.push("q.source_year<=?");
      params.push(filters.year_to);
    }
    const allowedKps = this.expandTaxonomy(filters.course_codes ?? config.course_codes ?? [], filters.kp_ids ?? config.kp_ids ?? []);
    if (allowedKps.length) {
      where.push(`EXISTS (SELECT 1 FROM question_kp kp WHERE kp.source_id=q.source_id AND kp.question_id=q.id
        AND kp.kp_id IN (${allowedKps.map(() => "?").join(",")}))`);
      params.push(...allowedKps);
    }
    const rows = this.db.prepare(`
      SELECT q.source_id, q.id, q.raw_json
      FROM questions q
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    `).all(...params);
    return rows.map((row) => ({
      source_id: row.source_id,
      question: JSON.parse(row.raw_json),
      is_original_redo: false,
      is_ai_variant: false
    }));
  }
  expandTaxonomy(courseCodes, requestedKps) {
    if (!requestedKps.length) return [];
    const courseFilter = courseCodes.length ? `AND course_code IN (${courseCodes.map(() => "?").join(",")})` : "";
    const rows = this.db.prepare(`SELECT course_code,kp_id,parent_id FROM taxonomy WHERE 1=1 ${courseFilter}`).all(...courseCodes);
    const children = /* @__PURE__ */ new Map();
    for (const row of rows) {
      const key = `${row.course_code}\0${row.parent_id ?? ""}`;
      const list = children.get(key) ?? [];
      list.push(row.kp_id);
      children.set(key, list);
    }
    const selected = /* @__PURE__ */ new Set();
    for (const requested of requestedKps) {
      for (const row of rows.filter((item) => item.kp_id === requested)) {
        const pending = [row.kp_id];
        while (pending.length) {
          const id = pending.pop();
          const key = `${row.course_code}\0${id}`;
          if (selected.has(key)) continue;
          selected.add(key);
          for (const child of children.get(key) ?? []) pending.push(child);
        }
      }
    }
    return [...selected].map((key) => key.slice(key.indexOf("\0") + 1));
  }
  addVariant({ paper_id, question: question2, score = 10, section_title = "AI \u53D8\u5F0F" }) {
    const paper = this.db.prepare("SELECT paper_id FROM papers WHERE paper_id=?").get(paper_id);
    if (!paper) throw new Error(`\u672A\u627E\u5230\u6307\u5B9A\u8BD5\u5377\uFF1A${paper_id}`);
    const variant = structuredClone(question2);
    variant.answer ??= { md: "", figures: [], origin: "ai", origin_detail: "AI-generated variant" };
    variant.answer.origin = "ai";
    variant.answer.origin_detail = String(variant.answer.origin_detail || "AI-generated variant");
    variant.source ??= { kind: "notes", batch: "ai_variant", ref: "AI \u53D8\u5F0F\u9898", year: null, term: null, exam_kind: null, url: null, rights: "original" };
    variant.source.batch = "ai_variant";
    variant.quality ??= { quarantined: false, quarantine_reason: null, confidence: null, note: null, overlap_hint: null };
    variant.quality.note = variant.quality.note || "AI \u53D8\u5F0F\u9898";
    assertQuestion(variant);
    let seq;
    transaction(this.db, () => {
      const row = this.db.prepare("SELECT max(seq) AS value FROM paper_items WHERE paper_id=?").get(paper_id);
      seq = (row.value ?? 0) + 1;
      this.db.prepare(`
        INSERT INTO paper_items(paper_id,seq,section_index,section_title,sub_seq,source_id,question_id,
          score,is_original_redo,is_ai_variant,question_snapshot_json)
        VALUES(?,?,0,?,?,?,?,?,0,1,?)
      `).run(paper_id, seq, String(section_title || "AI \u53D8\u5F0F"), seq, "local-ai-variant", variant.id, Number(score) || 10, JSON.stringify(variant));
      this.db.prepare("UPDATE papers SET updated_at=? WHERE paper_id=?").run((/* @__PURE__ */ new Date()).toISOString(), paper_id);
    });
    return { paper_id, seq, question: variant };
  }
  proposeVariant({ paper_id, question: question2, score = 10 }, request = {}) {
    if (!this.allowAiVariants || request.allow_ai_variants !== true) {
      throw new Error("AI variants require both the global setting and explicit per-paper opt-in");
    }
    const paper = this.db.prepare("SELECT paper_id FROM papers WHERE paper_id=?").get(paper_id);
    if (!paper) throw new Error(`Unknown paper: ${paper_id}`);
    const variant = structuredClone(question2);
    variant.answer.origin = "ai";
    variant.answer.origin_detail = String(variant.answer.origin_detail || "AI-generated variant");
    variant.source.batch = "ai_variant";
    variant.quality.note = "AI-generated variant";
    assertQuestion(variant);
    const draftId = randomUUID3();
    this.db.prepare(`
      INSERT INTO variant_drafts(draft_id,paper_id,question_json,score,created_at)
      VALUES(?,?,?,?,?)
    `).run(draftId, paper_id, JSON.stringify(variant), Number(score) || 10, (/* @__PURE__ */ new Date()).toISOString());
    return { draft_id: draftId, paper_id, question: variant, requires_confirmation: true };
  }
  confirmVariant(draftId) {
    const draft = this.db.prepare("SELECT * FROM variant_drafts WHERE draft_id=?").get(draftId);
    if (!draft) throw new Error(`Unknown or already confirmed variant: ${draftId}`);
    const question2 = JSON.parse(draft.question_json);
    if (question2.answer.origin !== "ai" || question2.source.batch !== "ai_variant") {
      throw new Error("AI variant markers are missing");
    }
    let seq;
    transaction(this.db, () => {
      const row = this.db.prepare("SELECT max(seq) AS value FROM paper_items WHERE paper_id=?").get(draft.paper_id);
      seq = (row.value ?? 0) + 1;
      this.db.prepare(`
        INSERT INTO paper_items(paper_id,seq,section_index,section_title,sub_seq,source_id,question_id,
          score,is_original_redo,is_ai_variant,question_snapshot_json)
        VALUES(?,?,0,'AI \u53D8\u5F0F',?,?,?, ?,0,1,?)
      `).run(draft.paper_id, seq, seq, "local-ai-variant", question2.id, draft.score, JSON.stringify(question2));
      this.db.prepare("DELETE FROM variant_drafts WHERE draft_id=?").run(draftId);
    });
    return { paper_id: draft.paper_id, seq, question: question2 };
  }
  save({ mode, title, courseCodes, config, items }) {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const paperId = randomUUID3();
    transaction(this.db, () => {
      this.db.prepare(`
        INSERT INTO papers(paper_id,title,mode,course_codes_json,header_meta_json,config_json,created_at,updated_at)
        VALUES(?,?,?,?,?,?,?,?)
      `).run(
        paperId,
        title,
        mode,
        JSON.stringify(courseCodes),
        JSON.stringify(config.header ?? {}),
        JSON.stringify(config),
        now,
        now
      );
      const add = this.db.prepare(`
        INSERT INTO paper_items(paper_id,seq,section_index,section_title,sub_seq,source_id,
          question_id,score,is_original_redo,is_ai_variant,comment_md,question_snapshot_json)
        VALUES(?,?,?,?,?,?,?,?,?,?,?,?)
      `);
      items.forEach((item, index) => add.run(
        paperId,
        index + 1,
        item.section_index ?? 0,
        item.section_title ?? "\u9898\u76EE",
        index + 1,
        item.source_id,
        item.question.id,
        item.score ?? 10,
        item.is_original_redo ? 1 : 0,
        item.is_ai_variant ? 1 : 0,
        item.comment_md ?? null,
        JSON.stringify(item.question)
      ));
    });
    return {
      paper_id: paperId,
      title,
      mode,
      assembled: items.length,
      items,
      config
    };
  }
  updateItems(paperId, updates) {
    if (!Array.isArray(updates) || updates.length === 0) throw new Error("Paper items are required");
    const existing = this.db.prepare("SELECT seq,source_id,question_id FROM paper_items WHERE paper_id=? ORDER BY seq").all(paperId);
    if (existing.length !== updates.length) throw new Error("The paper item list changed; refresh before editing");
    const bySeq = new Map(existing.map((item) => [item.seq, item]));
    const seen = /* @__PURE__ */ new Set();
    const normalized = updates.map((item) => {
      const source = bySeq.get(item.seq);
      const score = Number(item.score);
      if (!source || seen.has(item.seq)) throw new Error("Paper item order contains an unknown or duplicate item");
      if (!Number.isFinite(score) || score < 0 || score > 1e3) throw new Error("Item score must be between 0 and 1000");
      seen.add(item.seq);
      return { ...source, score };
    });
    transaction(this.db, () => {
      const offset = existing.length + 1;
      const move = this.db.prepare("UPDATE paper_items SET seq=? WHERE paper_id=? AND seq=?");
      for (const [index, item] of normalized.entries()) move.run(offset + index, paperId, item.seq);
      const save = this.db.prepare("UPDATE paper_items SET seq=?,sub_seq=?,score=? WHERE paper_id=? AND seq=?");
      for (const [index, item] of normalized.entries()) {
        save.run(index + 1, index + 1, item.score, paperId, offset + index);
      }
      this.db.prepare("UPDATE papers SET updated_at=? WHERE paper_id=?").run((/* @__PURE__ */ new Date()).toISOString(), paperId);
    });
    return this.get(paperId);
  }
  get(paperId) {
    const paper = this.db.prepare("SELECT * FROM papers WHERE paper_id=?").get(paperId);
    if (!paper) return null;
    const items = this.db.prepare("SELECT * FROM paper_items WHERE paper_id=? ORDER BY seq").all(paperId).map((item) => ({ ...item, question: JSON.parse(item.question_snapshot_json) }));
    return {
      ...paper,
      course_codes: JSON.parse(paper.course_codes_json),
      config: JSON.parse(paper.config_json),
      header_meta: JSON.parse(paper.header_meta_json),
      items
    };
  }
  list() {
    return this.db.prepare("SELECT * FROM papers ORDER BY updated_at DESC").all().map((paper) => ({
      ...paper,
      course_codes: JSON.parse(paper.course_codes_json),
      item_count: this.db.prepare("SELECT count(*) AS value FROM paper_items WHERE paper_id=?").get(paper.paper_id).value
    }));
  }
};
function relaxationSuggestions(filters) {
  const suggestions = [];
  if (filters.year_from || filters.year_to) suggestions.push("\u653E\u5BBD\u5E74\u4EFD\u8303\u56F4");
  if (filters.answer_origins?.length) suggestions.push("\u5141\u8BB8\u66F4\u591A\u7B54\u6848\u6765\u6E90");
  if (filters.exclude_batches?.length) suggestions.push("\u68C0\u67E5\u6392\u9664\u6279\u6B21");
  if (filters.difficulty_min || filters.difficulty_max) suggestions.push("\u653E\u5BBD\u96BE\u5EA6\u533A\u95F4");
  if (filters.kp_ids?.length) suggestions.push("\u9009\u62E9\u7236\u7EA7\u6216\u76F8\u90BB\u77E5\u8BC6\u70B9");
  return suggestions;
}
function createRandom(seed) {
  let state = typeof seed === "number" ? seed >>> 0 : hashSeed(String(seed));
  return () => {
    state = state * 1664525 + 1013904223 >>> 0;
    return state / 4294967296;
  };
}
function hashSeed(value) {
  let hash2 = 2166136261;
  for (const char of value) {
    hash2 ^= char.charCodeAt(0);
    hash2 = Math.imul(hash2, 16777619);
  }
  return hash2 >>> 0;
}
function shuffle2(values, random) {
  for (let index = values.length - 1; index > 0; index--) {
    const target = Math.floor(random() * (index + 1));
    [values[index], values[target]] = [values[target], values[index]];
  }
}
function sectionTitleForType(type) {
  return {
    single: "\u5355\u9879\u9009\u62E9\u9898",
    multi: "\u591A\u9879\u9009\u62E9\u9898",
    blank: "\u586B\u7A7A\u9898",
    solve: "\u8BA1\u7B97\u4E0E\u89E3\u7B54\u9898",
    proof: "\u8BC1\u660E\u9898"
  }[type] ?? "\u89E3\u7B54\u9898";
}

// src/host/progress.js
var ProgressService = class {
  /** Manage per-question practice completion and latest attempt state. */
  constructor({ db }) {
    this.db = db;
  }
  mark({ source_id, question_id, course_code, last_answer, last_correct } = {}) {
    if (!source_id || !question_id) {
      throw new Error("\u9700\u8981\u63D0\u4F9B source_id \u548C question_id");
    }
    const question2 = this.db.prepare("SELECT course_code FROM questions WHERE source_id=? AND id=?").get(source_id, question_id);
    const resolvedCourseCode = question2?.course_code || course_code;
    if (!resolvedCourseCode) {
      throw new Error(`\u9898\u76EE ${source_id}/${question_id} \u4E0D\u5B58\u5728\u6216\u672A\u5B89\u88C5`);
    }
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const normalizedCorrect = last_correct === true || last_correct === 1 ? 1 : last_correct === false || last_correct === 0 ? 0 : null;
    const answerText = last_answer !== void 0 && last_answer !== null ? String(last_answer) : "";
    const prior = this.db.prepare("SELECT * FROM question_progress WHERE source_id=? AND question_id=?").get(source_id, question_id);
    if (!prior) {
      this.db.prepare(`
        INSERT INTO question_progress(
          source_id, question_id, course_code, status, practice_count, last_answer, last_correct, last_practiced_at
        ) VALUES(?, ?, ?, 'done', 1, ?, ?, ?)
      `).run(source_id, question_id, resolvedCourseCode, answerText, normalizedCorrect, now);
    } else {
      this.db.prepare(`
        UPDATE question_progress
        SET status='done',
            practice_count=practice_count+1,
            last_answer=CASE WHEN ? THEN ? ELSE last_answer END,
            last_correct=CASE WHEN ? THEN ? ELSE last_correct END,
            last_practiced_at=?
        WHERE source_id=? AND question_id=?
      `).run(
        last_answer !== void 0 ? 1 : 0,
        answerText,
        last_correct !== void 0 ? 1 : 0,
        normalizedCorrect,
        now,
        source_id,
        question_id
      );
    }
    return this.get(source_id, question_id);
  }
  unmark({ source_id, question_id } = {}) {
    if (!source_id || !question_id) {
      throw new Error("\u9700\u8981\u63D0\u4F9B source_id \u548C question_id");
    }
    const changes = this.db.prepare("DELETE FROM question_progress WHERE source_id=? AND question_id=?").run(source_id, question_id).changes;
    return { removed: changes > 0, source_id, question_id };
  }
  get(source_id, question_id) {
    return this.db.prepare("SELECT * FROM question_progress WHERE source_id=? AND question_id=?").get(source_id, question_id) ?? null;
  }
};

// src/host/render.js
import fs5 from "node:fs/promises";
import path5 from "node:path";
import { createRequire } from "node:module";
import { randomUUID as randomUUID4 } from "node:crypto";
import katex from "katex";
import PptxGenJS from "pptxgenjs";
import { Resvg } from "@resvg/resvg-js";
import { mathjax } from "mathjax-full/js/mathjax.js";
import { TeX } from "mathjax-full/js/input/tex.js";
import { AllPackages } from "mathjax-full/js/input/tex/AllPackages.js";
import { SVG } from "mathjax-full/js/output/svg.js";
import { liteAdaptor } from "mathjax-full/js/adaptors/liteAdaptor.js";
import { RegisterHTMLHandler } from "mathjax-full/js/handlers/html.js";
var adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
var mathDocument = mathjax.document("", {
  InputJax: new TeX({ packages: AllPackages }),
  OutputJax: new SVG({ fontCache: "none" })
});
var templateDefaults = [
  {
    id: "ustc-exam",
    kind: "pdf",
    name: "\u4E2D\u79D1\u5927\u6807\u51C6\u8003\u8BD5\u5377",
    description: "\u5947\u6570\u9875\u88C5\u8BA2\u7EBF\u3001\u52A8\u6001\u5F97\u5206\u8868\u3001\u9ED1\u4F53\u89E3/\u8BC1\u660E\u3001\u7EA2\u8272\u70B9\u8BC4",
    engine: "xelatex",
    supportsModes: ["inline-solution", "split"],
    entry: "./template.tex"
  },
  {
    id: "gaokao",
    kind: "pdf",
    name: "\u9AD8\u8003\u6807\u51C6\u8003\u8BD5\u5377",
    description: "\u5168\u56FD\u6807\u51C6\u8003\u8BD5\u5377\u7248\u5F0F\uFF08\u5377\u5934\u6CE8\u610F\u4E8B\u9879\u3001\u5927\u9898\u8D4B\u5206\u3001\u8FDE\u7EED\u7F16\u53F7\uFF09",
    engine: "xelatex",
    supportsModes: ["inline-solution", "split"],
    entry: "./template.tex"
  },
  {
    id: "review-classic",
    kind: "ppt",
    name: "\u7ECF\u5178\u8BB2\u8BC4 PPT",
    description: "16:9 \u5BBD\u5C4F\u5C01\u9762 + \u6BCF\u9898\u53CC\u9875\uFF08\u4F5C\u7B54\u9875\u4E0E\u89E3\u6790\u8BB2\u8BC4\u9875\uFF09",
    engine: "pptxgenjs"
  }
];
var MATH_SPLIT_RE = /(\$\$[\s\S]+?\$\$|\$[^$\n]+\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\))/g;
var RenderService = class {
  constructor({ db, dataDir, xelatexBin = "xelatex", subprocess, bundleRoot, latexEnv }) {
    this.db = db;
    this.dataDir = dataDir;
    this.xelatexBin = xelatexBin;
    this.subprocess = subprocess;
    this.bundleRoot = bundleRoot;
    this.latexEnv = latexEnv ?? new LatexEnvService({ dataDir, subprocess, xelatexBin });
    this.exportsRoot = path5.join(dataDir, "exports");
  }
  async templates() {
    const result = templateDefaults.map((template) => ({ ...template, source: "builtin" }));
    for (const kind of ["pdf", "ppt"]) {
      const directory = path5.join(this.dataDir, "templates", kind);
      const entries = await fs5.readdir(directory, { withFileTypes: true }).catch(() => []);
      for (const entry of entries) {
        if (!entry.isDirectory()) continue;
        const file = path5.join(directory, entry.name, "template.json");
        const template = await fs5.readFile(file, "utf8").then(JSON.parse, () => null);
        if (!template || template.kind !== kind || !/^[a-z0-9][a-z0-9._-]{0,63}$/.test(template.id)) continue;
        const index = result.findIndex((item) => item.kind === kind && item.id === template.id);
        const discovered = { ...template, source: "custom" };
        if (index >= 0) result[index] = discovered;
        else result.push(discovered);
      }
    }
    return result;
  }
  async render({ paper_id, format, template_id, mode = "inline-solution", options = {} }, signal) {
    const paper = this.loadPaper(paper_id);
    const templates = await this.templates();
    const targetKind = format === "ppt" ? "ppt" : "pdf";
    const resolvedTemplateId = template_id || (targetKind === "ppt" ? "review-classic" : "ustc-exam");
    const template = templates.find((item) => item.id === resolvedTemplateId && item.kind === targetKind);
    if (!template) throw new Error(`\u672A\u627E\u5230\u6A21\u677F\uFF1A${resolvedTemplateId}`);
    const exportId = randomUUID4();
    const outputDir = path5.join(this.exportsRoot, paper_id, exportId);
    await fs5.mkdir(outputDir, { recursive: true });
    let result;
    if (format === "ppt") {
      result = await this.renderPpt(paper, template, outputDir, options, signal);
    } else if (format === "pdf") {
      if (!["inline-solution", "split"].includes(mode)) throw new Error("PDF \u7248\u5F0F\u4EC5\u652F\u6301\u300C\u9898\u76EE\u540E\u9644\u89E3\u6790\u300D\u6216\u300C\u539F\u9898\u4E0E\u7B54\u6848\u5206\u5F00\u300D");
      result = await this.renderPdf(paper, template, mode, options, outputDir, signal);
    } else {
      throw new Error("\u5BFC\u51FA\u683C\u5F0F\u4EC5\u652F\u6301 PDF \u6216 PPT");
    }
    const status = result.degraded_reason ? "degraded" : "ok";
    this.db.prepare(`
      INSERT INTO exports(export_id,paper_id,format,template_id,export_mode,options_json,
        artifacts_json,status,degraded_reason,log_excerpt,created_at)
      VALUES(?,?,?,?,?,?,?,?,?,?,?)
    `).run(
      exportId,
      paper_id,
      format,
      template.id,
      format === "ppt" ? "slides" : mode,
      JSON.stringify(options),
      JSON.stringify(result.artifacts),
      status,
      result.degraded_reason ?? null,
      result.log?.slice(-4e3) ?? null,
      (/* @__PURE__ */ new Date()).toISOString()
    );
    return { export_id: exportId, paper_id, format, template_id: template.id, export_mode: format === "ppt" ? "slides" : mode, status, ...result };
  }
  loadPaper(paperId) {
    const paper = this.db.prepare("SELECT * FROM papers WHERE paper_id=?").get(paperId);
    if (!paper) throw new Error(`\u672A\u627E\u5230\u6307\u5B9A\u8BD5\u5377`);
    const items = this.db.prepare("SELECT * FROM paper_items WHERE paper_id=? ORDER BY seq").all(paperId).map((item) => ({ ...item, question: JSON.parse(item.question_snapshot_json) }));
    const courseCodes = JSON.parse(paper.course_codes_json);
    const courseNames = courseCodes.map((code) => {
      const row = this.db.prepare("SELECT name FROM courses WHERE code=? ORDER BY installed DESC LIMIT 1").get(code);
      return row?.name || code;
    });
    return {
      ...paper,
      header_meta: JSON.parse(paper.header_meta_json),
      course_codes: courseCodes,
      course_names: courseNames,
      items
    };
  }
  async resolveQuestionFigures(item) {
    const resolved = /* @__PURE__ */ new Map();
    const question2 = item.question;
    const figs = [
      ...question2.stem?.figures ?? [],
      ...question2.answer?.figures ?? [],
      ...question2.solution?.figures ?? [],
      ...(question2.options ?? []).flatMap((o) => o.figures ?? [])
    ];
    const baseDir = item.source_id === "local-personal" ? path5.join(this.dataDir, "personal", "courses", question2.course_code) : path5.join(this.dataDir, "cache", item.source_id, "courses", question2.course_code);
    for (const fig of figs) {
      if (!fig?.path) continue;
      const full = path5.resolve(baseDir, ...fig.path.split("/"));
      try {
        const fh = await fs5.open(full, "r");
        try {
          const head = Buffer.alloc(8);
          const { bytesRead } = await fh.read(head, 0, 8, 0);
          if (bytesRead >= 4 && isValidLatexImageHeader(head)) {
            resolved.set(fig.path, full);
          }
        } finally {
          await fh.close();
        }
      } catch {
      }
    }
    return resolved;
  }
  async renderPdf(paper, template, mode, options, outputDir, signal) {
    const fields = buildPdfFields(paper, mode, options);
    const figureMaps = /* @__PURE__ */ new Map();
    for (const item of paper.items) {
      figureMaps.set(`${item.source_id}\0${item.question_id}`, await this.resolveQuestionFigures(item));
    }
    const artifacts = {};
    const texPaths = [];
    const logPaths = [];
    let log = "";
    let degradedReason = null;
    let errorExcerpt = null;
    const splitLayout = options.splitLayout === "combined" ? "combined" : "two-files";
    const outputs = mode === "split" ? splitLayout === "combined" ? [{ name: "inline", combinedSplit: true, items: paper.items, showSolutions: false, answerOnly: false }] : [
      { name: "paper", items: paper.items, showSolutions: false, answerOnly: false },
      { name: "answers", items: paper.items, showSolutions: true, answerOnly: true }
    ] : [{ name: "inline", items: paper.items, showSolutions: true, answerOnly: false }];
    for (const output of outputs) {
      const custom = template.source === "custom";
      const entry = String(template.entry ?? "template.tex.hbs").replace(/^\.\//, "");
      const templatePath = custom ? safeTemplatePath(path5.join(this.dataDir, "templates", "pdf", template.id), entry) : path5.join(this.bundleRoot, "templates", "pdf", template.id, "template.tex");
      const templateSource = await fs5.readFile(templatePath, "utf8").catch(() => null);
      const generateTex = (safeFallback = false) => {
        if (custom) {
          return this.buildCustomTex(paper, output, fields, options, templateSource, figureMaps, safeFallback);
        }
        return Promise.resolve(buildTex(template.id, paper, output, fields, options, templateSource, figureMaps, safeFallback));
      };
      let tex = await generateTex(false);
      const texPath = path5.join(outputDir, `${output.name}.tex`);
      await fs5.writeFile(texPath, tex, "utf8");
      artifacts[`${output.name}Tex`] = this.publicPath(texPath);
      texPaths.push(texPath);
      let compiled = await this.compileTex(texPath, outputDir, signal);
      log += compiled.log;
      const firstCompiled = compiled;
      if (!compiled.ok && !/未检测到本机 xelatex|不可用|unavailable/i.test(compiled.reason ?? "")) {
        const firstTexPath = path5.join(outputDir, `${output.name}.first-attempt.tex`);
        const firstLogPath = path5.join(outputDir, `${output.name}.first-attempt.log`);
        await fs5.writeFile(firstTexPath, tex, "utf8").catch(() => {
        });
        await fs5.writeFile(firstLogPath, compiled.log || "", "utf8").catch(() => {
        });
        texPaths.push(firstTexPath);
        logPaths.push(firstLogPath);
        tex = await generateTex(true);
        await fs5.writeFile(texPath, tex, "utf8");
        const retried = await this.compileTex(texPath, outputDir, signal);
        log += `
--- \u5B89\u5168\u964D\u7EA7\u91CD\u8BD5 ---
${retried.log}`;
        compiled = retried;
      }
      if (compiled.logPath) {
        artifacts[`${output.name}Log`] = this.publicPath(compiled.logPath);
        logPaths.push(compiled.logPath);
      }
      const artifactName = output.name === "paper" ? "questionPdf" : output.name === "answers" ? "answerPdf" : "inlinePdf";
      if (compiled.ok) {
        artifacts[artifactName] = this.publicPath(path5.join(outputDir, `${output.name}.pdf`));
      } else {
        degradedReason = compiled.reason;
        errorExcerpt = firstCompiled.errorExcerpt || compiled.errorExcerpt || null;
      }
      artifacts[`${output.name}TexPath`] = this.publicPath(texPath);
    }
    const htmlOutputs = mode === "split" ? [
      { name: "paper", items: paper.items, showSolutions: false, answerOnly: false },
      { name: "answers", items: paper.items, showSolutions: true, answerOnly: true }
    ] : [{ name: "inline", items: paper.items, showSolutions: true, answerOnly: false }];
    const htmlPath = path5.join(outputDir, "preview.html");
    const katexCandidates = [
      path5.join(this.bundleRoot, "dist", "katex"),
      path5.join(this.bundleRoot, "node_modules", "katex", "dist")
    ];
    try {
      const req = createRequire(import.meta.url);
      katexCandidates.push(path5.join(path5.dirname(req.resolve("katex/package.json")), "dist"));
    } catch {
    }
    const katexRoot = await firstExistingPath(katexCandidates);
    await fs5.copyFile(path5.join(katexRoot, "katex.min.css"), path5.join(outputDir, "katex.min.css"));
    await fs5.cp(path5.join(katexRoot, "fonts"), path5.join(outputDir, "fonts"), { recursive: true });
    await fs5.writeFile(htmlPath, buildPrintableHtml(paper, htmlOutputs, fields, mode), "utf8");
    artifacts.html = this.publicPath(htmlPath);
    return {
      artifacts,
      degraded_reason: degradedReason,
      error_excerpt: errorExcerpt,
      log,
      tex_paths: [...new Set(texPaths)],
      log_paths: [...new Set(logPaths)],
      preview_url: artifacts.inlinePdf || artifacts.questionPdf || artifacts.html,
      output_dir: this.publicPath(outputDir),
      output_dir_abs: outputDir
    };
  }
  async buildCustomTex(paper, output, fields, options, templateSource, figureMaps, safeFallback) {
    const baseSource = await fs5.readFile(path5.join(this.bundleRoot, "templates", "pdf", "ustc-exam", "template.tex"), "utf8");
    const standard = buildTex("ustc-exam", paper, output, fields, options, baseSource, figureMaps, safeFallback);
    const begin = standard.indexOf("\\begin{document}");
    const end = standard.lastIndexOf("\\end{document}");
    const content = standard.slice(begin + "\\begin{document}".length, end).trim();
    return interpolateTemplate(templateSource, {
      document: standard,
      body: content,
      title: latexText(fields.courseTitle),
      schoolTerm: latexText(fields.schoolTerm),
      examDate: latexText(fields.examDate),
      mode: fields.mode
    });
  }
  async compileTex(texPath, cwd, signal) {
    if (!this.subprocess) return { ok: false, reason: "\u672C\u5730\u6392\u7248\u8FDB\u7A0B\u670D\u52A1\u4E0D\u53EF\u7528\uFF0C\u5DF2\u5207\u6362\u4E3A\u53EF\u6253\u5370\u7F51\u9875\u7248", log: "" };
    const detected = await this.latexEnv.detect(this.xelatexBin, signal);
    if (!detected.available || !detected.executable) {
      return { ok: false, reason: "\u672A\u68C0\u6D4B\u5230\u672C\u673A xelatex\uFF0C\u53EF\u70B9\u51FB\u300C\u4E00\u952E\u5B89\u88C5\u300D\u90E8\u7F72\u8F7B\u91CF LaTeX \u73AF\u5883\uFF0C\u5F53\u524D\u5DF2\u63D0\u4F9B\u53EF\u6253\u5370\u7F51\u9875\u7248", log: "" };
    }
    const executable = detected.executable;
    const binDir = path5.dirname(executable);
    const env = binDir && binDir !== "." ? { ...process.env, PATH: `${binDir}${path5.delimiter}${process.env.PATH ?? ""}` } : void 0;
    const texBaseName = path5.basename(texPath);
    const stemName = texBaseName.replace(/\.tex$/i, "");
    const compileLogPath = path5.join(cwd, `${stemName}.compile.log`);
    const texLogPath = path5.join(cwd, `${stemName}.log`);
    let log = "";
    try {
      for (let pass = 0; pass < 2; pass++) {
        if (signal?.aborted) throw signal.reason ?? new Error("\u5BFC\u51FA\u5DF2\u53D6\u6D88");
        const result = await runProcess(this.subprocess, [
          executable,
          "-no-shell-escape",
          "-halt-on-error",
          "-interaction=nonstopmode",
          "-file-line-error",
          texBaseName
        ], { cwd, env, signal, timeoutMs: 9e4, check: false });
        log += `=== XeLaTeX Pass ${pass + 1} (exit=${result.exitCode}) ===
${result.stdout}
${result.stderr}
`;
        if (result.exitCode !== 0) {
          await fs5.writeFile(compileLogPath, log, "utf8").catch(() => {
          });
          const nativeLog = await fs5.readFile(texLogPath, "utf8").catch(() => "");
          const excerpt2 = extractLatexErrorSummary(log, nativeLog, texBaseName);
          const preferredLogPath = nativeLog ? texLogPath : compileLogPath;
          const summary = excerpt2 ? `\uFF1A${excerpt2}` : "";
          return {
            ok: false,
            reason: `LaTeX \u7F16\u8BD1\u672A\u901A\u8FC7\uFF08\u7B2C ${pass + 1} \u904D\uFF09${summary}\uFF1B\u5DF2\u63D0\u4F9B\u53EF\u6253\u5370\u7F51\u9875\u7248\uFF08\u65E5\u5FD7\uFF1A${preferredLogPath}\uFF09`,
            errorExcerpt: excerpt2,
            logPath: preferredLogPath,
            log
          };
        }
      }
      await fs5.writeFile(compileLogPath, log, "utf8").catch(() => {
      });
      return { ok: true, log, logPath: compileLogPath };
    } catch (error) {
      const msg = formatErrorMessage(error, "\u672A\u77E5\u7F16\u8BD1\u5F02\u5E38");
      log += `
=== Exception ===
${msg}
`;
      await fs5.writeFile(compileLogPath, log, "utf8").catch(() => {
      });
      return {
        ok: false,
        reason: `LaTeX \u7F16\u8BD1\u5F02\u5E38\uFF1A${msg}\uFF08\u65E5\u5FD7\uFF1A${compileLogPath}\uFF09`,
        errorExcerpt: msg,
        logPath: compileLogPath,
        log
      };
    }
  }
  async loadPptAssets() {
    const candidates = [
      path5.join(this.bundleRoot, "templates", "ppt", "review-classic", "assets"),
      path5.join(this.bundleRoot, "dist", "templates", "ppt", "review-classic", "assets")
    ];
    let assetDir = null;
    for (const dir of candidates) {
      try {
        await fs5.access(dir);
        assetDir = dir;
        break;
      } catch {
      }
    }
    if (!assetDir) return { fontFiles: [] };
    const readDataUri = async (file, mime) => {
      try {
        const buf = await fs5.readFile(path5.join(assetDir, file));
        return `data:${mime};base64,${buf.toString("base64")}`;
      } catch {
        return null;
      }
    };
    const fontFiles = [];
    for (const fontName of [
      "SpaceGrotesk-Bold.ttf",
      "SpaceGrotesk-SemiBold.ttf",
      "JetBrainsMono-Medium.ttf",
      "NotoSansSC-Bold.ttf",
      "NotoSansSC-Regular.ttf"
    ]) {
      const fp = path5.join(assetDir, "fonts", fontName);
      try {
        await fs5.access(fp);
        fontFiles.push(fp);
      } catch {
      }
    }
    return {
      bgContent: await readDataUri("bg-content.jpg", "image/jpeg"),
      iconQuestion: await readDataUri("icon-question.png", "image/png"),
      iconSolution: await readDataUri("icon-solution.png", "image/png"),
      fontFiles
    };
  }
  async renderPpt(paper, template, outputDir, options = {}, signal) {
    let stage = "ppt-init";
    const errorLogPath = path5.join(outputDir, "export-error.log");
    try {
      if (signal?.aborted) throw signal.reason ?? new Error("\u5BFC\u51FA\u5DF2\u53D6\u6D88");
      const rasterizeText = Boolean(options?.rasterizeText);
      const maxThumbnails = Number.isInteger(options?.maxThumbnails) ? Math.max(0, options.maxThumbnails) : 40;
      const assets = await this.loadPptAssets();
      const pptx = new PptxGenJS();
      pptx.layout = "LAYOUT_WIDE";
      pptx.author = "dsh-study";
      pptx.subject = "\u8BFE\u7A0B\u8BB2\u8BC4\u4E0E\u9519\u9898\u590D\u76D8";
      pptx.title = paper.title;
      pptx.company = "dsh-study";
      const theme = {
        background: stripHash(template.theme?.background ?? "FAF9F5"),
        text: stripHash(template.theme?.text ?? "15181E"),
        body: stripHash(template.theme?.body ?? "2B2F36"),
        accent: stripHash(template.theme?.accent ?? "1F5FC9"),
        highlight: stripHash(template.theme?.highlight ?? "B45309"),
        muted: stripHash(template.theme?.muted ?? "6B6F76"),
        border: stripHash(template.theme?.border ?? "DAD7CE"),
        railMuted: stripHash(template.theme?.railMuted ?? "B9B6AC")
      };
      pptx.theme = { headFontFace: PPTX_TITLE_FONT, bodyFontFace: PPTX_TITLE_FONT, lang: "zh-CN" };
      const modeLabel = { mistake: "\u9519\u9898\u5DE9\u56FA", exam: "\u6A21\u62DF\u6D4B\u8BD5", topic: "\u4E13\u9898\u7EC3\u4E60" }[paper.mode] ?? "\u7EC3\u4E60\u8BB2\u8BC4";
      const totalQuestions = paper.items.length;
      if (assets.bgContent) {
        pptx.defineSlideMaster({
          title: "DSH_CONTENT",
          background: { data: assets.bgContent }
        });
      }
      const thumbnailRoot = path5.join(outputDir, "slides");
      await fs5.mkdir(thumbnailRoot, { recursive: true });
      const slides = [];
      const emit = async (items, meta, notes) => {
        const slideNo = slides.length + 1;
        stage = `ppt-slide-${slideNo}`;
        const useContentMaster = Boolean(assets.bgContent && items.some((it) => it.type === "bg-image"));
        const slide = useContentMaster ? pptx.addSlide({ masterName: "DSH_CONTENT" }) : pptx.addSlide();
        if (!useContentMaster) slide.background = { color: theme.background };
        drawScenePptx(pptx, slide, items, assets.fontFiles, { skipBgImage: useContentMaster, rasterizeText });
        if (notes) slide.addNotes(notes);
        let thumbnailPath = null;
        if (slideNo <= maxThumbnails) {
          stage = `ppt-thumb-${slideNo}`;
          const file2 = path5.join(thumbnailRoot, `slide-${String(slideNo).padStart(3, "0")}.png`);
          await fs5.writeFile(file2, renderSvgToPng(sceneToSvg(items, theme), SLIDE_W, assets.fontFiles));
          thumbnailPath = this.publicPath(file2);
        }
        slides.push({ ...meta, thumbnail_path: thumbnailPath });
      };
      stage = "ppt-cover";
      await emit(coverScene(theme, {
        kicker: modeLabel,
        title: paper.title,
        assets
      }), { title: paper.title, type: "cover", question_id: null });
      for (const [index, item] of paper.items.entries()) {
        if (signal?.aborted) throw signal.reason ?? new Error("\u5BFC\u51FA\u5DF2\u53D6\u6D88");
        stage = `ppt-question-${index + 1}`;
        const question2 = item.question;
        const refShort = truncateText(question2.source?.ref ?? "", 34);
        const badge = item.is_ai_variant ? "AI \u53D8\u5F0F" : item.is_original_redo ? "\u9519\u9898\u91CD\u505A" : "";
        const qType = typeLabel(question2.type);
        const qBlocks = [{ text: question2.stem.md, color: theme.body }];
        if (question2.options?.length) {
          for (const opt of question2.options) {
            qBlocks.push({ label: `${opt.key}. `, labelColor: theme.accent, text: opt.md, color: theme.body, indent: 18 });
          }
        }
        const qPages = composeRichPages(qBlocks, {
          maxWidth: BODY_W,
          maxHeight: 540,
          preferredFontSize: 25,
          minFontSize: 18,
          defaultColor: theme.body
        });
        for (const [pageIdx, page] of qPages.entries()) {
          const pageSuffix = qPages.length > 1 ? `\uFF08${pageIdx + 1}/${qPages.length}\uFF09` : "";
          await emit(contentScene(theme, {
            number: index + 1,
            total: totalQuestions,
            tone: "question",
            heading: `${qType} \xB7 ${item.score} \u5206${pageSuffix}`,
            aside: [badge, refShort].filter(Boolean).join("\u3000\xB7\u3000"),
            page,
            assets
          }), { title: `\u7B2C ${index + 1} \u9898 \xB7 \u4F5C\u7B54${pageSuffix}`, type: "question", question_id: question2.id });
        }
        stage = `ppt-solution-${index + 1}`;
        const solBlocks = [];
        if (shouldShowAnswerLine(question2)) {
          solBlocks.push({
            label: "\u3010\u7B54\u6848\u3011",
            labelColor: theme.highlight,
            text: question2.answer.md,
            color: theme.body
          });
        }
        const solBody = resolveSolutionText(question2);
        if (solBody) {
          solBlocks.push({
            label: question2.type === "proof" ? "\u3010\u8BC1\u660E\u3011" : "\u3010\u8BE6\u89E3\u3011",
            labelColor: theme.highlight,
            text: solBody,
            color: theme.body
          });
        }
        const reviewNote = [item.comment_md, question2.quality?.note].filter(Boolean).join("\uFF1B");
        if (reviewNote) {
          solBlocks.push({ label: "\u3010\u70B9\u8BC4\u4E0E\u6613\u9519\u3011", labelColor: "C01C28", text: reviewNote, color: "C01C28" });
        }
        const solPages = composeRichPages(solBlocks, {
          maxWidth: BODY_W,
          maxHeight: 545,
          preferredFontSize: 22,
          minFontSize: 16,
          defaultColor: theme.body
        });
        const notesText = [
          `\u9898\u76EE\u51FA\u5904\uFF1A${question2.source?.ref || "\u672A\u6807\u6CE8"}`,
          `\u77E5\u8BC6\u70B9\uFF1A${(question2.tags?.kp_ids ?? []).join("\u3001")}`,
          `\u96BE\u5EA6\uFF1A${question2.tags?.difficulty ?? 3} / 5`,
          `\u7B54\u6848\u6765\u6E90\uFF1A${originLabel(question2.answer.origin)}\uFF08${question2.answer.origin_detail || "\u65E0"}\uFF09`,
          `\u5B8C\u6574\u89E3\u6790\uFF1A
${question2.solution.md || question2.answer.md}`
        ].join("\n");
        for (const [pageIdx, page] of solPages.entries()) {
          const pageSuffix = pageIdx > 0 ? `\uFF08\u7EED ${pageIdx + 1}/${solPages.length}\uFF09` : "";
          await emit(contentScene(theme, {
            number: index + 1,
            total: totalQuestions,
            tone: "solution",
            heading: `\u89E3\u6790 \xB7 ${qType}${pageSuffix}`,
            aside: refShort,
            page,
            assets
          }), {
            title: `\u7B2C ${index + 1} \u9898 \xB7 \u89E3\u6790${pageIdx > 0 ? ` (${pageIdx + 1})` : ""}`,
            type: "solution",
            question_id: question2.id
          }, pageIdx === 0 ? notesText : null);
        }
      }
      stage = "ppt-write-file";
      const file = path5.join(outputDir, "review.pptx");
      await pptx.writeFile({ fileName: file });
      const manifest = {
        paper_id: paper.paper_id,
        template_id: template.id,
        title: paper.title,
        text_layer: !rasterizeText,
        total_slides: slides.length,
        thumbnails_generated: slides.filter((s) => Boolean(s.thumbnail_path)).length,
        slides
      };
      const manifestPath = path5.join(outputDir, "slides-manifest.json");
      await fs5.writeFile(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
      return {
        artifacts: {
          pptx: this.publicPath(file),
          slidesManifest: this.publicPath(manifestPath)
        },
        preview_url: this.publicPath(manifestPath),
        output_dir: this.publicPath(outputDir),
        output_dir_abs: outputDir,
        tex_paths: [],
        log_paths: []
      };
    } catch (error) {
      const detail = error instanceof Error ? error.stack || error.message : formatErrorMessage(error);
      await fs5.writeFile(errorLogPath, `stage: ${stage}
error: ${detail}
`, "utf8").catch(() => {
      });
      throw createStageError(stage, error, { output_dir: outputDir, log_path: errorLogPath });
    }
  }
  publicPath(filePath) {
    return path5.relative(this.dataDir, filePath).split(path5.sep).join("/");
  }
};
function currentAcademicTerm() {
  const now = /* @__PURE__ */ new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  if (month >= 8) return `${year}--${year + 1}\u5B66\u5E74\u7B2C\u4E00\u5B66\u671F`;
  if (month <= 1) return `${year - 1}--${year}\u5B66\u5E74\u7B2C\u4E00\u5B66\u671F`;
  return `${year - 1}--${year}\u5B66\u5E74\u7B2C\u4E8C\u5B66\u671F`;
}
function formatDateDots(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}.${m}.${d}`;
}
function buildPdfFields(paper, mode, options = {}) {
  const term = currentAcademicTerm();
  const defaultSchoolTerm = `\u4E2D\u56FD\u79D1\u5B66\u6280\u672F\u5927\u5B66${term}`;
  return {
    schoolTerm: String(options.schoolTerm || paper.header_meta?.schoolTerm || defaultSchoolTerm),
    courseTitle: String(options.courseTitle || paper.header_meta?.courseTitle || paper.title),
    examDate: String(options.examDate || paper.header_meta?.examDate || formatDateDots(/* @__PURE__ */ new Date())),
    examForm: String(options.examForm || paper.header_meta?.examForm || "\u95ED\u5377"),
    footerTerm: String(options.footerTerm || paper.header_meta?.footerTerm || term),
    subject: String(options.subject || paper.course_names?.[0] || "\u6570\u5B66"),
    showBindingLine: options.showBindingLine !== false,
    writeSpace: { compact: "3cm", standard: "5.5cm", spacious: "7cm" }[options.writeSpace] ?? "5.5cm",
    mode
  };
}
function buildTex(templateId, paper, output, fields, options, source, figureMaps, safeFallback = false) {
  const isGaokao = templateId === "gaokao";
  if (!source) throw new Error(`\u7F3A\u5C11\u6A21\u677F\u6587\u4EF6\uFF1A${templateId}`);
  if (output.combinedSplit) {
    const qOut = { ...output, combinedSplit: false, showSolutions: false, answerOnly: false };
    const aOut = { ...output, combinedSplit: false, showSolutions: true, answerOnly: true };
    const preamble2 = buildPreamble(isGaokao, source, fields, { showSolutions: false, answerOnly: false });
    const qBody = buildDocumentSection(isGaokao, paper, qOut, fields, figureMaps, safeFallback, true);
    const aBody = buildDocumentSection(isGaokao, paper, aOut, fields, figureMaps, safeFallback, true);
    const switchCmd = isGaokao ? "\\GaokaoAnswerOnlytrue\\GaokaoShowAnswertrue\n" : "\\ShowBindingLinefalse\\AnswerSheetOnlytrue\\ShowInlineSolutiontrue\n";
    return `${preamble2}
\\begin{document}
${qBody}
\\clearpage
${switchCmd}${aBody}
\\end{document}
`;
  }
  const preamble = buildPreamble(isGaokao, source, fields, output);
  const docBody = buildDocumentSection(isGaokao, paper, output, fields, figureMaps, safeFallback, false);
  return `${preamble}
\\begin{document}
${docBody}
\\end{document}
`;
}
function buildPreamble(isGaokao, source, fields, output) {
  const marker = source.indexOf("% Dynamic question and answer content");
  const base = marker >= 0 ? source.slice(0, marker) : source;
  if (isGaokao) {
    return base.replace("__DSH_SHOW_ANSWER__", output.showSolutions ? "true" : "false").replace("__DSH_ANSWER_ONLY__", output.answerOnly ? "true" : "false").replace("__DSH_SOLUTION_MODE__", output.showSolutions ? "show-stay" : "hide").replace("__DSH_TITLE__", latexText(fields.courseTitle)).replace("__DSH_SUBJECT__", latexText(fields.subject));
  }
  return base.replace("__DSH_EXAM_SCHOOL_TERM__", latexText(fields.schoolTerm)).replace("__DSH_EXAM_COURSE_TITLE__", latexText(fields.courseTitle)).replace("__DSH_EXAM_DATE__", latexText(fields.examDate)).replace("__DSH_EXAM_FORM__", latexText(fields.examForm)).replace("__DSH_EXAM_FOOTER_TERM__", latexText(fields.footerTerm)).replace("\\ShowBindingLinetrue", `\\ShowBindingLine${fields.showBindingLine && !output.answerOnly ? "true" : "false"}`).replace("\\ShowInlineSolutiontrue", `\\ShowInlineSolution${output.showSolutions ? "true" : "false"}`).replace("\\AnswerSheetOnlyfalse", `\\AnswerSheetOnly${output.answerOnly ? "true" : "false"}`);
}
function buildDocumentSection(isGaokao, paper, output, fields, figureMaps, safeFallback, isCombined) {
  const lines = [];
  const totalScore = paper.items.reduce((sum, item) => sum + Number(item.score || 0), 0);
  if (isGaokao) {
    if (isCombined && !output.answerOnly) {
      lines.push("\\GaokaoAnswerOnlyfalse");
      lines.push("\\GaokaoShowAnswerfalse");
    }
    lines.push("\\GaokaoHeader");
    if (!output.answerOnly) {
      lines.push("\\begin{GaokaoNotice}");
      lines.push("  \\item \u7B54\u5377\u524D\uFF0C\u8003\u751F\u52A1\u5FC5\u5C06\u81EA\u5DF1\u7684\u59D3\u540D\u3001\u5B66\u53F7\u6216\u51C6\u8003\u8BC1\u53F7\u586B\u5199\u6E05\u695A\u3002");
      lines.push("  \\item \u5BA2\u89C2\u9898\u8BF7\u5728\u62EC\u53F7\u5185\u586B\u6D82\u6B63\u786E\u9009\u9879\uFF1B\u975E\u9009\u62E9\u9898\u5E94\u5199\u51FA\u5FC5\u8981\u7684\u6587\u5B57\u8BF4\u660E\u3001\u8BC1\u660E\u8FC7\u7A0B\u6216\u6F14\u7B97\u6B65\u9AA4\u3002");
      lines.push(`  \\item \u672C\u8BD5\u5377\u5171 ${paper.items.length} \u9898\uFF0C\u6EE1\u5206 ${totalScore} \u5206\u3002`);
      lines.push("\\end{GaokaoNotice}");
    }
  } else {
    if (isCombined && !output.answerOnly) {
      lines.push("\\ShowBindingLine" + (fields.showBindingLine ? "true" : "false"));
      lines.push("\\AnswerSheetOnlyfalse");
      lines.push("\\ShowInlineSolutionfalse");
    }
    lines.push("\\UstcHeader");
    lines.push(scoreTable(paper.items, output.answerOnly));
  }
  let sequence = 0;
  const groups = groupItems(output.items);
  for (const [sectionIndex, group] of groups.entries()) {
    const scoreDetail = formatSectionScore(group);
    if (isGaokao) {
      const sectionNumber = chineseNumber(sectionIndex + 1);
      lines.push(`\\GaokaoSection{${sectionNumber}}{${latexText(group.title)}\uFF1A${scoreDetail}}`);
      lines.push(`\\begin{enumerate}[label=\\arabic*., start=${sequence + 1}, leftmargin=2.2em, itemsep=4mm]`);
    } else {
      const sectionNumber = chineseNumber(sectionIndex + 1);
      lines.push(`\\UstcSection{${sectionNumber}}{${scoreDetail}}{${latexText(group.title)}}`);
      lines.push("\\begin{enumerate}[label=(\\arabic*), leftmargin=2.2em, itemsep=3.5mm]");
    }
    for (const item of group.items) {
      const question2 = item.question;
      const figMap = figureMaps?.get(`${item.source_id}\0${item.question_id}`) ?? /* @__PURE__ */ new Map();
      sequence++;
      const scoreTag = isGaokao && (question2.type === "solve" || question2.type === "proof") ? `(${item.score}\u5206)\\ ` : "";
      lines.push(`\\item ${output.answerOnly ? "" : scoreTag}`);
      if (!output.answerOnly) {
        const stemTex = renderMarkdownToLatex(question2.stem.md, safeFallback, true);
        const choiceSuffix = isGaokao && (question2.type === "single" || question2.type === "multi") ? output.showSolutions ? ` \\GaokaoParen[${extractChoiceKey(question2.answer.md)}]` : " \\GaokaoParen" : "";
        lines.push(`${stemTex}${choiceSuffix}`);
        lines.push(...renderFiguresLatex(question2.stem.figures, figMap));
        if (question2.options?.length) {
          if (isGaokao) {
            if (question2.options.length <= 4) {
              const opts = [...question2.options];
              while (opts.length < 4) opts.push({ md: "" });
              lines.push(`\\GaokaoOptions{${opts.slice(0, 4).map((o) => renderMarkdownToLatex(o.md, safeFallback, false)).join("}{")}}`);
            } else {
              lines.push("\\begin{enumerate}[label=\\Alph*., leftmargin=2em, itemsep=1mm]");
              for (const option of question2.options) {
                lines.push(`  \\item ${renderMarkdownToLatex(option.md, safeFallback, false)}`);
              }
              lines.push("\\end{enumerate}");
            }
          } else {
            const opts = [...question2.options];
            while (opts.length < 4) opts.push({ md: "" });
            lines.push(`\\UstcOptions{${opts.slice(0, 4).map((o) => renderMarkdownToLatex(o.md, safeFallback, false)).join("}{")}}`);
          }
        }
      }
      if (output.showSolutions) {
        const label = question2.type === "proof" ? "\u8BC1\u660E" : "\u89E3";
        const solText = resolveSolutionText(question2);
        const showAns = shouldShowAnswerLine(question2);
        if (isGaokao) {
          lines.push("\\begin{GaokaoSolution}");
          if (showAns) {
            lines.push(`\\noindent\\textbf{\u3010\u7B54\u6848\u3011}\\ ${renderMarkdownToLatex(question2.answer.md, safeFallback, false)}\\par\\smallskip`);
          }
          if (solText) {
            lines.push(`\\noindent\\textbf{\u3010${label}\u3011}\\ ${renderMarkdownToLatex(solText, safeFallback, false)}`);
          }
          lines.push(...renderFiguresLatex(question2.solution.figures, figMap));
          const comment = buildCommentText(item, question2);
          if (comment) {
            lines.push(`\\par\\smallskip\\noindent{\\color{ExamCommentRed}\\textbf{\u70B9\u8BC4\uFF1A}${renderMarkdownToLatex(comment, safeFallback, false)}}`);
          }
          lines.push("\\end{GaokaoSolution}");
        } else {
          if (showAns) {
            lines.push(`\\par\\vspace{1mm}\\noindent{\\bfseries\\heiti \u7B54\u6848\uFF1A}\\ ${renderMarkdownToLatex(question2.answer.md, safeFallback, false)}`);
          }
          if (solText) {
            lines.push(`\\begin{UstcSolution}[${label}]{${fields.writeSpace}}`);
            lines.push(renderMarkdownToLatex(solText, safeFallback, false));
            lines.push(...renderFiguresLatex(question2.solution.figures, figMap));
            lines.push("\\end{UstcSolution}");
          }
          const comment = buildCommentText(item, question2);
          if (comment) {
            lines.push(`\\UstcComment{${renderMarkdownToLatex(comment, safeFallback, false)}}`);
          }
        }
      } else if (!isGaokao && (question2.type === "solve" || question2.type === "proof")) {
        lines.push(`\\par\\vspace{${fields.writeSpace}}`);
      } else if (isGaokao && (question2.type === "solve" || question2.type === "proof")) {
        lines.push(`\\par\\vspace{${fields.writeSpace}}`);
      }
    }
    lines.push("\\end{enumerate}");
  }
  return lines.join("\n");
}
function formatSectionScore(group) {
  const n = group.items.length;
  const uniform = n > 1 && group.items.every((it) => Number(it.score) === Number(group.items[0].score));
  if (uniform) return `\u5171${group.score}\u5206\uFF0C\u6BCF\u5C0F\u9898${group.items[0].score}\u5206`;
  return `\u5171${group.score}\u5206`;
}
function buildCommentText(item, question2) {
  const parts = [];
  if (item.comment_md) parts.push(item.comment_md);
  if (question2.quality?.note && question2.quality.note !== item.comment_md) parts.push(question2.quality.note);
  if (question2.answer?.origin === "ai" || item.is_ai_variant) {
    parts.push("\u672C\u9898\u542B AI \u63A8\u5BFC\u6216\u53D8\u5F0F\uFF0C\u8BF7\u6CE8\u610F\u6838\u9A8C\u3002");
  }
  return parts.join("\uFF1B");
}
function shouldShowAnswerLine(question2) {
  const ans = String(question2.answer?.md ?? "").trim();
  const sol = String(question2.solution?.md ?? "").trim();
  if (!ans) return false;
  if (question2.type === "proof" && sol && ans.length > 80) return false;
  if (sol && normalizeCompare(ans) === normalizeCompare(sol)) return false;
  return true;
}
function resolveSolutionText(question2) {
  const md = String(question2.solution?.md ?? "").trim();
  if (md) return md;
  const steps = question2.solution?.steps ?? [];
  if (steps.length) return steps.map((s, i) => `(${i + 1}) ${s}`).join("\n");
  return "";
}
function normalizeCompare(s) {
  return String(s).replace(/\s+/g, "").toLowerCase();
}
function extractChoiceKey(answerMd) {
  const match = String(answerMd ?? "").match(/[A-D]{1,4}/);
  return match ? match[0] : "";
}
function renderFiguresLatex(figures, figMap) {
  if (!figures?.length) return [];
  const lines = [];
  for (const fig of figures) {
    const abs = figMap.get(fig.path);
    if (!abs) continue;
    const ext = path5.extname(abs).toLowerCase();
    if (![".png", ".jpg", ".jpeg", ".pdf"].includes(ext)) continue;
    const posixPath = abs.split(path5.sep).join("/");
    lines.push(`\\begin{center}\\includegraphics[width=0.68\\linewidth,height=55mm,keepaspectratio]{${posixPath}}\\end{center}`);
  }
  return lines;
}
function groupItems(items) {
  const groups = [];
  for (const item of items) {
    const key = cleanSectionTitle(item.section_title, item.question?.type);
    let group = groups.at(-1);
    if (!group || group.key !== key) {
      group = { key, title: key, items: [], score: 0 };
      groups.push(group);
    }
    group.items.push(item);
    group.score += Number(item.score) || 0;
  }
  return groups;
}
function cleanSectionTitle(raw, fallbackType) {
  let text = String(raw ?? "").trim();
  if (!text || text === "\u9898\u76EE") return defaultSectionTitle(fallbackType);
  text = text.replace(/^(?:第\s*[一二三四五六七八九十百\d]+\s*(?:部分|大题|节)\s*[：:、.．\s]*)/u, "").replace(/^(?:[（(]\s*[一二三四五六七八九十\d]+\s*[)）]\s*[：:、.．\s]*)/u, "").replace(/^(?:[一二三四五六七八九十]+(?:\s*[、.．:：]\s*|\s+))/u, "").replace(/^(?:\d+\s*[、.．:：]\s*)/u, "").trim();
  const scoreParenRe = /\s*[（(][^）)]*(?:每\s*(?:小)?题|共\s*\d+|本大题|\d+(?:\.\d+)?\s*分|\d+\s*(?:小)?题)[^）)]*[)）]\s*$/u;
  while (scoreParenRe.test(text)) {
    text = text.replace(scoreParenRe, "").trim();
  }
  text = text.replace(/[\s，,、;；]*(?:本大题)?(?:共\s*\d+\s*(?:小)?题[\s，,]*)?(?:每\s*(?:小)?题\s*\d+(?:\.\d+)?\s*分[\s，,]*)?(?:共\s*\d+(?:\.\d+)?\s*分)\s*$/u, "").trim();
  return text || defaultSectionTitle(fallbackType);
}
function defaultSectionTitle(type) {
  return {
    single: "\u5355\u9879\u9009\u62E9\u9898",
    multi: "\u591A\u9879\u9009\u62E9\u9898",
    blank: "\u586B\u7A7A\u9898",
    solve: "\u8BA1\u7B97\u4E0E\u89E3\u7B54\u9898",
    proof: "\u8BC1\u660E\u9898"
  }[type] ?? "\u89E3\u7B54\u9898";
}
function scoreTable(items, answerOnly) {
  const groups = groupItems(items);
  if (!groups.length || answerOnly) return "";
  const columns = `|c|${"c|".repeat(groups.length + 1)}`;
  const top = ["\\textbf{\u9898\u53F7}", ...groups.map((_, index) => chineseNumber(index + 1)), "\\textbf{\u603B\u5206}"];
  const scores = groups.map((group) => group.score);
  const total = scores.reduce((sum, score) => sum + score, 0);
  return `\\begin{UstcScoreTable}{${columns}}
  ${top.join(" & ")} \\\\ \\hline
  \\textbf{\u6EE1\u5206} & ${scores.join(" & ")} & ${total} \\\\ \\hline
  \\textbf{\u5F97\u5206} & ${groups.map(() => "\\hspace{11mm}").join(" & ")} & \\hspace{13mm} \\\\
\\end{UstcScoreTable}`;
}
function renderMarkdownToLatex(markdown, safeFallback = false, breakInlineSubItems = false) {
  let raw = String(markdown ?? "").trim();
  if (!raw) return "";
  if (safeFallback) {
    return latexText(raw.replace(/\$+/g, ""));
  }
  if (breakInlineSubItems) {
    const heavyMathCount = (raw.match(/\\(?:int|sum|lim|frac|dfrac|prod|sqrt)\b/g) ?? []).length;
    const hasSubItems = /[（(]2[）)]/.test(raw);
    if (heavyMathCount >= 2 && hasSubItems && !raw.includes("\n")) {
      raw = raw.replace(/\s*([：:;；。])\s*([（(][1-9][）)])/g, "$1\n$2 ").replace(/^\s*([^（(\n]{2,20})\s*([（(]1[）)])/g, "$1\n$2 ");
    }
  }
  const paragraphs = raw.split(/\r?\n\s*\r?\n/);
  return paragraphs.map((para) => {
    const lines = para.split(/\r?\n/);
    if (lines.length >= 2 && lines[0].includes("|") && /^\s*\|?[\s:-]+\|/.test(lines[1])) {
      return markdownTableToLatex(lines);
    }
    return lines.map((line) => convertInlineLatex(line)).join("\\\\\n");
  }).join("\n\\par\\smallskip\n");
}
function markdownTableToLatex(lines) {
  const rows = lines.filter((_, idx) => idx !== 1).map((line) => line.replace(/^\s*\||\|\s*$/g, "").split("|").map((cell) => convertInlineLatex(cell.trim()))).filter((cells) => cells.length > 0);
  if (!rows.length) return "";
  const cols = Math.max(...rows.map((r) => r.length));
  const colSpec = `|${"c|".repeat(cols)}`;
  const body = rows.map((r) => {
    const padded = [...r, ...Array(Math.max(0, cols - r.length)).fill("")];
    return `${padded.join(" & ")} \\\\ \\hline`;
  }).join("\n");
  const inner = `\\begin{tabular}{${colSpec}}\\hline
${body}
\\end{tabular}`;
  return cols >= 5 ? `\\begin{center}\\resizebox{\\linewidth}{!}{${inner}}\\end{center}` : `\\begin{center}${inner}\\end{center}`;
}
function convertInlineLatex(text) {
  const tokens = String(text ?? "").split(MATH_SPLIT_RE);
  return tokens.map((token) => {
    if (token.startsWith("$") && token.endsWith("$") || token.startsWith("\\[") || token.startsWith("\\(")) {
      const display = token.startsWith("$$") || token.startsWith("\\[");
      const math = sanitizeMath(stripMathDelimiters(token));
      if (/\\begin\{(?:align|align\*|gather|gather\*|multline|multline\*|equation|equation\*)\}/.test(math)) {
        return `
${math}
`;
      }
      return display ? `
\\[${math}\\]
` : `\\(${math}\\)`;
    }
    return convertTextFormatting(token);
  }).join("");
}
function convertTextFormatting(text) {
  const parts = String(text ?? "").split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g);
  return parts.map((part) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return `\\textbf{${latexText(part.slice(2, -2))}}`;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return `\\emph{${latexText(part.slice(1, -1))}}`;
    }
    return latexText(part);
  }).join("");
}
function stripMathDelimiters(token) {
  if (token.startsWith("$$") && token.endsWith("$$")) return token.slice(2, -2).trim();
  if (token.startsWith("\\[") && token.endsWith("\\]")) return token.slice(2, -2).trim();
  if (token.startsWith("\\(") && token.endsWith("\\)")) return token.slice(2, -2).trim();
  if (token.startsWith("$") && token.endsWith("$")) return token.slice(1, -1).trim();
  return token;
}
function sanitizeMath(value) {
  let out = String(value).replace(/\\(?:input|include|includeonly|openout|write|write18|read|readline|catcode|csname|usepackage|documentclass|newcommand|renewcommand|def|gdef|loop|special)\b/gi, "\\text{[blocked]}");
  out = out.replace(/(?<!\\text\{)([\u4e00-\u9fff，。；：、！？（）【】《》“”‘’]+)/g, "\\text{$1}");
  return out;
}
function latexText(value) {
  return String(value ?? "").replace(/\\/g, "\\textbackslash{}").replace(/([#$%&_{}])/g, "\\$1").replace(/\^/g, "\\textasciicircum{}").replace(/~/g, "\\textasciitilde{}");
}
function buildPrintableHtml(paper, outputs, fields) {
  const pages = outputs.map((output) => {
    const groups = groupItems(output.items);
    let seq = 0;
    const sectionHtml = groups.map((group, secIdx) => {
      const itemsHtml = group.items.map((item) => {
        seq++;
        const question2 = item.question;
        const prompt = output.answerOnly ? "" : `<div class="stem">${markdownHtml(question2.stem.md)}</div>`;
        const options = output.answerOnly || !question2.options?.length ? "" : `<div class="options">${question2.options.map((option) => `<div><strong>${escapeHtml(option.key)}.</strong> ${markdownHtml(option.md)}</div>`).join("")}</div>`;
        const solText = resolveSolutionText(question2);
        const comment = buildCommentText(item, question2);
        const solution = output.showSolutions ? `<section class="solution">
              ${shouldShowAnswerLine(question2) ? `<div class="ans-line"><strong>\u7B54\u6848\uFF1A</strong>${markdownHtml(question2.answer.md)}</div>` : ""}
              ${solText ? `<div class="sol-body"><strong>${question2.type === "proof" ? "\u8BC1\u660E" : "\u89E3"}</strong>\u3000${markdownHtml(solText)}</div>` : ""}
              ${comment ? `<p class="comment"><strong>\u70B9\u8BC4\uFF1A</strong>${markdownHtml(comment)}</p>` : ""}
            </section>` : question2.type === "solve" || question2.type === "proof" ? '<div class="answer-space"></div>' : "";
        return `<article class="q-item"><div class="q-no">(${seq}) ${output.answerOnly ? "" : `<span class="q-score">\uFF08${item.score} \u5206\uFF09</span>`}</div>${prompt}${options}${solution}</article>`;
      }).join("");
      return `<section class="exam-section"><h2>${chineseNumber(secIdx + 1)}.\uFF08${formatSectionScore(group)}\uFF09${escapeHtml(group.title)}</h2>${itemsHtml}</section>`;
    }).join("");
    return `<section class="page">
      <header class="exam-header">
        <div class="school-term">${escapeHtml(fields.schoolTerm)}</div>
        <div class="course-title">${escapeHtml(fields.courseTitle)}${output.answerOnly ? "\u2014\u2014\u53C2\u8003\u7B54\u6848\u4E0E\u89E3\u6790" : ""}</div>
        <div class="meta-line">\u8003\u8BD5\u65F6\u95F4 <u>${escapeHtml(fields.examDate)}</u>\u3000\u3000\u8003\u8BD5\u5F62\u5F0F <u>${escapeHtml(fields.examForm)}</u></div>
      </header>
      ${output.answerOnly ? "" : scoreHtml(paper.items)}
      ${sectionHtml}
    </section>`;
  }).join("");
  return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><link rel="stylesheet" href="/api/dsh-study/katex?file=katex.min.css"><link rel="stylesheet" href="katex.min.css"><title>${escapeHtml(paper.title)}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1"><style>
    body{font-family:"Songti SC","Noto Serif CJK SC","SimSun","Microsoft YaHei",serif;color:#111827;background:#f3f4f6;margin:0;padding:20px;line-height:1.8;font-size:15px}
    .page{background:#fff;max-width:820px;margin:0 auto 24px;padding:40px 48px;box-shadow:0 1px 4px rgba(0,0,0,.08)}
    .exam-header{text-align:center;margin-bottom:20px}
    .school-term,.course-title{font-family:"Microsoft YaHei","SimHei",sans-serif;font-size:20px;font-weight:700;line-height:1.5}
    .meta-line{margin-top:8px;font-size:14px;color:#374151}
    .meta-line u{text-decoration:none;border-bottom:1px solid #374151;padding:0 16px}
    table.score-table{border-collapse:collapse;margin:16px auto 24px;font-size:14px}
    table.score-table td{border:1px solid #374151;padding:6px 16px;text-align:center;min-width:34px}
    h2{font-family:"Microsoft YaHei","SimHei",sans-serif;font-size:15.5px;font-weight:700;margin:22px 0 12px}
    .q-item{margin-bottom:16px}.q-no{font-weight:600;margin-bottom:4px}.q-score{font-weight:400;color:#6b7280;font-size:13px}
    .options{display:grid;grid-template-columns:1fr 1fr;gap:6px 24px;margin:8px 0 8px 18px}
    .solution{margin-top:10px;padding-left:4px}.ans-line{margin-bottom:6px}.comment{color:#c01c28;margin:8px 0 0}
    .answer-space{height:${fields.writeSpace}}
    @media print{body{background:#fff;padding:0}.page{box-shadow:none;margin:0;padding:12mm 16mm;break-after:page}.page:last-child{break-after:auto}.q-item{break-inside:avoid}}
    </style></head><body>${pages}</body></html>`;
}
function scoreHtml(items) {
  const groups = groupItems(items);
  const scores = groups.map((group) => group.score);
  const total = scores.reduce((sum, score) => sum + score, 0);
  return `<table class="score-table">
    <tr><td><strong>\u9898\u53F7</strong></td>${groups.map((_, i) => `<td>${chineseNumber(i + 1)}</td>`).join("")}<td><strong>\u603B\u5206</strong></td></tr>
    <tr><td><strong>\u6EE1\u5206</strong></td>${scores.map((s) => `<td>${s}</td>`).join("")}<td>${total}</td></tr>
    <tr><td><strong>\u5F97\u5206</strong></td>${groups.map(() => "<td>&nbsp;</td>").join("")}<td>&nbsp;</td></tr>
  </table>`;
}
function markdownHtml(value) {
  return String(value ?? "").split(MATH_SPLIT_RE).map((part) => {
    if (part.startsWith("$") && part.endsWith("$") || part.startsWith("\\[") || part.startsWith("\\(")) {
      const display = part.startsWith("$$") || part.startsWith("\\[");
      const math = stripMathDelimiters(part);
      try {
        return katex.renderToString(math, { displayMode: display, throwOnError: false, trust: false });
      } catch {
        return `<code>${escapeHtml(math)}</code>`;
      }
    }
    return escapeHtml(part).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>").replace(/\n/g, "<br>");
  }).join("");
}
var SLIDE_W = 1280;
var SLIDE_H = 720;
var PX_PER_IN = 96;
var BODY_X = 56;
var BODY_W = 1136;
var PPTX_TITLE_FONT = "Noto Sans SC";
function mixHex(hex, t, base = "FAF9F5") {
  const a = parseInt(stripHash(hex), 16);
  const b = parseInt(stripHash(base), 16);
  return [16, 8, 0].map((shift) => Math.round((a >> shift & 255) * t + (b >> shift & 255) * (1 - t)).toString(16).padStart(2, "0")).join("").toUpperCase();
}
function wrapByWidth(text, fontSize, maxWidth, maxLines) {
  const lines = [];
  let line = "";
  let width = 0;
  for (const ch of String(text ?? "")) {
    const w = estimateCharWidth(ch, fontSize);
    if (line && width + w > maxWidth) {
      lines.push(line);
      line = "";
      width = 0;
    }
    line += ch;
    width += w;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, -1)}\u2026`;
  }
  return lines;
}
function splitScriptRuns(str) {
  const runs = [];
  for (const ch of String(str ?? "")) {
    const cjk = ch.codePointAt(0) > 11903;
    if (runs.length && runs[runs.length - 1].cjk === cjk) runs[runs.length - 1].text += ch;
    else runs.push({ cjk, text: ch });
  }
  return runs;
}
var CJK_BOLD_FALLBACK = "DSH Noto Bold,PingFang SC,Noto Sans CJK SC,DengXian,Microsoft YaHei,SimHei,sans-serif";
var CJK_REG_FALLBACK = "DSH Noto,PingFang SC,Noto Sans CJK SC,DengXian,Microsoft YaHei,SimHei,sans-serif";
function renderSvgStyledLine(line, role, bold) {
  if (role === "numeral") return escapeHtml(line);
  const latinFam = role === "kicker" ? "DSH Mono,DSH Space Semi,sans-serif" : bold ? "DSH Space Bold,DSH Noto Bold,sans-serif" : "DSH Noto,sans-serif";
  const cjkFam = bold ? CJK_BOLD_FALLBACK : CJK_REG_FALLBACK;
  return splitScriptRuns(line).map((run) => {
    const fam = run.cjk ? cjkFam : latinFam;
    return `<tspan font-family="${fam}">${escapeHtml(run.text)}</tspan>`;
  }).join("");
}
function textItemToSvgElements(item, { offsetX = 0, offsetY = 0 } = {}) {
  const lines = item.lines ?? [item.text];
  const lineHeight = item.lineHeight ?? item.size * 1.25;
  const blockH = lines.length * lineHeight;
  const top = (item.valign === "top" ? item.y : item.y + (item.h - blockH) / 2) - offsetY;
  const anchor = item.align === "right" ? "end" : item.align === "center" ? "middle" : "start";
  const x = (item.align === "right" ? item.x + item.w : item.align === "center" ? item.x + item.w / 2 : item.x) - offsetX;
  const spacing = item.spacing ? ` letter-spacing="${item.spacing}"` : item.role === "numeral" ? ' letter-spacing="-0.6"' : "";
  const baseFamily = item.role === "numeral" ? "DSH Space Semi,DSH Space Bold,sans-serif" : item.bold ? CJK_BOLD_FALLBACK : CJK_REG_FALLBACK;
  return lines.map((line, i) => {
    const baseline = top + i * lineHeight + lineHeight / 2 + item.size * 0.35;
    const inner = renderSvgStyledLine(line, item.role ?? "body", !!item.bold);
    return `<text x="${x.toFixed(1)}" y="${baseline.toFixed(1)}" text-anchor="${anchor}" font-family="${baseFamily}" font-size="${item.size}"${spacing} fill="#${item.color}">${inner}</text>`;
  });
}
function coverScene(theme, { kicker, title, assets = {} }) {
  const tint = (t) => mixHex(theme.accent, t, theme.background);
  const p = {
    A: [1280, 0],
    B: [1010, 0],
    C: [1150, 150],
    D: [1280, 260],
    E: [960, 250],
    F: [1080, 380],
    G: [1280, 470],
    H: [900, 470],
    I: [1010, 600],
    J: [1280, 720],
    K: [880, 720],
    L: [1160, 560]
  };
  const facets = [
    ["BCA", 0.1],
    ["ACD", 0.24],
    ["BEC", 0.05],
    ["CEF", 0.36],
    ["CFD", 0.14],
    ["DFG", 0.07],
    ["EHF", 0.18],
    ["FHI", 0.06],
    ["FIL", 1],
    ["FLG", 0.28],
    ["GLJ", 0.12],
    ["LIJ", 0.2],
    ["IKJ", 0.09],
    ["HKI", 0.05]
  ];
  const items = facets.map(([keys, t]) => ({
    type: "poly",
    points: [...keys].map((k) => p[k]),
    fill: tint(t),
    stroke: theme.background,
    strokeWidth: 1.5
  }));
  items.push(
    { type: "poly", points: [[860, 96], [960, 250], [830, 236]], stroke: theme.accent, strokeWidth: 1.2 },
    { type: "poly", points: [[900, 470], [852, 506], [895, 530]], fill: theme.highlight },
    ...[[860, 96], [830, 236], [960, 250], [900, 470]].map(([cx, cy]) => ({ type: "dot", cx, cy, r: 3.5, fill: theme.accent }))
  );
  const titleLines = wrapByWidth(title, 48, 700, 3);
  const lineHeight = 64;
  const blockH = 44 + 22 + titleLines.length * lineHeight + 36 + 16;
  const startY = Math.round((SLIDE_H - blockH) / 2) - 6;
  const titleY = startY + 54;
  const railY = titleY + titleLines.length * lineHeight + 36;
  if (assets.iconQuestion) {
    items.push({ type: "pic", x: 96, y: startY, w: 32, h: 32, data: assets.iconQuestion });
  } else {
    items.push({ type: "poly", points: [[96, startY + 11], [106, startY + 11], [106, startY + 21], [96, startY + 21]], fill: theme.accent });
  }
  items.push(
    { type: "text", x: 140, y: startY, w: 560, h: 32, text: kicker, size: 17, bold: true, role: "kicker", color: theme.accent, spacing: 3.5 },
    { type: "text", x: 96, y: titleY, w: 740, h: titleLines.length * lineHeight, lines: titleLines, lineHeight, size: 48, bold: true, role: "display", color: theme.text, valign: "top" },
    // 标题下方的流线型起笔轨（与内页呼应）
    { type: "line", x1: 96, y1: railY, x2: 162, y2: railY, color: theme.accent, width: 2 },
    { type: "line", x1: 184, y1: railY, x2: 332, y2: railY, color: theme.railMuted, width: 1.2, dash: "dash" },
    { type: "dot", cx: 173, cy: railY, r: 8, fill: theme.background, stroke: theme.accent, strokeWidth: 1.8 },
    { type: "dot", cx: 173, cy: railY, r: 3.5, fill: theme.accent },
    { type: "dot", cx: 338, cy: railY, r: 3.8, fill: theme.background, stroke: theme.railMuted, strokeWidth: 1.4 }
  );
  return items;
}
function buildRouteRail(theme, mark, { number: number2, total, y = 92 }) {
  const items = [];
  const n = Math.max(1, Number(total) || 1);
  const cur = Math.max(0, Math.min(n - 1, (Number(number2) || 1) - 1));
  const stations = Math.min(n, 12);
  const active = n <= 12 ? cur : Math.min(stations - 1, Math.round(cur / Math.max(1, n - 1) * (stations - 1)));
  if (stations === 1) {
    const cx = 104;
    items.push(
      { type: "line", x1: BODY_X, y1: y, x2: cx - 11, y2: y, color: mark, width: 1.8 },
      { type: "line", x1: cx + 11, y1: y, x2: 1214, y2: y, color: theme.railMuted, width: 1.2, dash: "dash" },
      { type: "dot", cx, cy: y, r: 8.5, fill: theme.background, stroke: mark, strokeWidth: 1.8 },
      { type: "dot", cx, cy: y, r: 3.8, fill: mark },
      { type: "dot", cx: 1220, cy: y, r: 3.8, fill: theme.background, stroke: theme.railMuted, strokeWidth: 1.4 }
    );
    return items;
  }
  const x0 = 96;
  const xEnd = 1216;
  const step = (xEnd - x0) / (stations - 1);
  const xs = Array.from({ length: stations }, (_, i) => Math.round(x0 + i * step));
  items.push({
    type: "line",
    x1: BODY_X,
    y1: y,
    x2: xs[0] - (active === 0 ? 11 : 6),
    y2: y,
    color: mark,
    width: 1.8
  });
  for (let i = 0; i < stations - 1; i++) {
    const a = xs[i] + (i === active ? 11 : 6);
    const b = xs[i + 1] - (i + 1 === active ? 11 : 6);
    if (b <= a) continue;
    if (i < active) {
      items.push({ type: "line", x1: a, y1: y, x2: b, y2: y, color: mark, width: 1.8 });
    } else {
      items.push({ type: "line", x1: a, y1: y, x2: b, y2: y, color: theme.railMuted, width: 1.2, dash: "dash" });
    }
  }
  for (let i = 0; i < stations; i++) {
    if (i < active) {
      items.push({ type: "dot", cx: xs[i], cy: y, r: 3.6, fill: mark });
    } else if (i === active) {
      items.push(
        { type: "dot", cx: xs[i], cy: y, r: 8.5, fill: theme.background, stroke: mark, strokeWidth: 1.8 },
        { type: "dot", cx: xs[i], cy: y, r: 3.8, fill: mark }
      );
    } else {
      items.push({ type: "dot", cx: xs[i], cy: y, r: 3.8, fill: theme.background, stroke: theme.railMuted, strokeWidth: 1.4 });
    }
  }
  return items;
}
function contentScene(theme, { number: number2, total, tone, heading, aside, page, assets = {} }) {
  const isSol = tone === "solution";
  const mark = isSol ? theme.highlight : theme.accent;
  const iconData = isSol ? assets.iconSolution : assets.iconQuestion;
  const items = [];
  if (assets.bgContent) {
    items.push({ type: "bg-image", data: assets.bgContent });
  }
  if (iconData) {
    items.push({ type: "pic", x: BODY_X, y: 36, w: 30, h: 30, data: iconData });
  }
  const numX = iconData ? BODY_X + 40 : BODY_X;
  items.push(
    { type: "text", x: numX, y: 30, w: 54, h: 42, text: String(number2).padStart(2, "0"), size: 32, bold: true, role: "numeral", color: mark },
    { type: "line", x1: numX + 58, y1: 40, x2: numX + 58, y2: 63, color: theme.border, width: 1.2 },
    { type: "text", x: numX + 74, y: 32, w: 560, h: 38, text: heading, size: 22, bold: true, role: "display", color: theme.text }
  );
  if (aside) {
    items.push({ type: "text", x: 740, y: 34, w: 484, h: 34, text: aside, size: 13.5, role: "aside", color: theme.muted, align: "right" });
  }
  items.push(...buildRouteRail(theme, mark, { number: number2, total, y: 92 }));
  items.push({ type: "image", x: BODY_X, y: 124, page });
  return items;
}
function pxToPt(px) {
  return Math.max(8, Math.round(Number(px || 16) * 0.75 * 10) / 10);
}
function drawRichPagePptx(slide, page, originX, originY) {
  const inch = (v) => v / PX_PER_IN;
  const lines = page.lines ?? [];
  const maxWidth = page.width ?? BODY_W;
  let y = 4;
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const isPureText = line.items.length > 0 && line.items.every((it) => it.kind === "text");
    if (isPureText) {
      const startY = y;
      const baseIndent = line.indent ?? (line.items[0]?.x ?? 0);
      const paraId = line.paraId;
      const runs = [];
      let blockH = 0;
      let j = i;
      while (j < lines.length) {
        const cur = lines[j];
        if (cur.paraId !== paraId || (cur.indent ?? (cur.items[0]?.x ?? 0)) !== baseIndent) break;
        if (!cur.items.length || !cur.items.every((it) => it.kind === "text")) break;
        for (const atom of cur.items) {
          const prev = runs.at(-1);
          if (prev && prev.options.color === atom.color && prev.options.bold === !!atom.bold && prev.options.fontSize === pxToPt(atom.fontSize)) {
            prev.text += atom.text;
          } else {
            runs.push({
              text: atom.text,
              options: {
                fontFace: PPTX_TITLE_FONT,
                fontSize: pxToPt(atom.fontSize),
                color: atom.color,
                bold: !!atom.bold
              }
            });
          }
        }
        blockH += cur.ascent + cur.descent + cur.gapAfter;
        j++;
      }
      const boxW = Math.max(40, maxWidth - baseIndent + 12);
      const boxH = Math.max(24, blockH + 6);
      if (runs.length) {
        slide.addText(runs, {
          x: inch(originX + baseIndent),
          y: inch(originY + startY),
          w: inch(boxW),
          h: inch(boxH),
          margin: 0,
          valign: "top",
          wrap: true,
          lineSpacingMultiple: 1.32
        });
      }
      y += blockH;
      i = j;
      continue;
    }
    const baseline = y + line.ascent;
    let span = null;
    const flushSpan = () => {
      if (!span) return;
      const textW = Math.min(SLIDE_W - originX - span.x - 16, Math.max(span.width + 14, span.fontSize * 1.2));
      slide.addText(span.text, {
        x: inch(originX + span.x),
        y: inch(originY + baseline - span.fontSize * 0.92),
        w: inch(Math.max(18, textW)),
        h: inch(span.fontSize * 1.35),
        fontFace: PPTX_TITLE_FONT,
        fontSize: pxToPt(span.fontSize),
        bold: !!span.bold,
        color: span.color,
        margin: 0,
        valign: "middle",
        wrap: false
      });
      span = null;
    };
    for (const item of line.items) {
      if (item.kind === "text") {
        if (span && span.color === item.color && span.bold === !!item.bold && span.fontSize === item.fontSize) {
          span.text += item.text;
          span.width += item.width;
        } else {
          flushSpan();
          span = { x: item.x, width: item.width, text: item.text, color: item.color, bold: !!item.bold, fontSize: item.fontSize };
        }
      } else if (item.kind === "inline-math") {
        flushSpan();
        const top = baseline - item.ascent;
        const png = renderMathSvgToPng(item.metrics, item.drawWidth, item.drawHeight);
        slide.addImage({
          data: `data:image/png;base64,${Buffer.from(png).toString("base64")}`,
          x: inch(originX + item.x + 1),
          y: inch(originY + top),
          w: inch(item.drawWidth),
          h: inch(item.drawHeight)
        });
      }
    }
    flushSpan();
    y = baseline + line.descent + line.gapAfter;
    i++;
  }
}
function drawScenePptx(pptx, slide, items, fontFiles = [], { skipBgImage = false, rasterizeText = false } = {}) {
  const inch = (v) => v / PX_PER_IN;
  const textItems = [];
  for (const item of items) {
    if (item.type === "bg-image") {
      if (skipBgImage) continue;
      slide.addImage({
        data: item.data,
        x: 0,
        y: 0,
        w: inch(SLIDE_W),
        h: inch(SLIDE_H)
      });
    } else if (item.type === "pic") {
      slide.addImage({
        data: item.data,
        x: inch(item.x),
        y: inch(item.y),
        w: inch(item.w),
        h: inch(item.h)
      });
    } else if (item.type === "poly" || item.type === "line") {
      const points = item.type === "line" ? [[item.x1, item.y1], [item.x2, item.y2]] : item.points;
      const xs = points.map((pt) => pt[0]);
      const ys = points.map((pt) => pt[1]);
      const x0 = Math.min(...xs);
      const y0 = Math.min(...ys);
      const geom = points.map(([x, y]) => ({ x: inch(x - x0), y: inch(y - y0) }));
      if (item.type === "poly") geom.push({ close: true });
      const stroke = item.type === "line" ? { color: item.color, width: item.width, dash: item.dash } : item.stroke ? { color: item.stroke, width: item.strokeWidth } : null;
      slide.addShape(pptx.ShapeType.custGeom, {
        x: inch(x0),
        y: inch(y0),
        w: inch(Math.max(1, Math.max(...xs) - x0)),
        h: inch(Math.max(1, Math.max(...ys) - y0)),
        points: geom,
        ...item.fill ? { fill: { color: item.fill } } : {},
        ...stroke ? {
          line: {
            color: stroke.color,
            width: stroke.width * 0.75,
            ...stroke.dash === "dash" ? { dashType: "dash" } : {}
          }
        } : {}
      });
    } else if (item.type === "dot") {
      slide.addShape(pptx.ShapeType.ellipse, {
        x: inch(item.cx - item.r),
        y: inch(item.cy - item.r),
        w: inch(item.r * 2),
        h: inch(item.r * 2),
        ...item.fill ? { fill: { color: item.fill } } : {},
        ...item.stroke ? { line: { color: item.stroke, width: (item.strokeWidth ?? 1.5) * 0.75 } } : { line: { type: "none" } }
      });
    } else if (item.type === "text") {
      if (rasterizeText) {
        textItems.push(item);
      } else {
        const lines = item.lines ?? [item.text];
        slide.addText(lines.join("\n"), {
          x: inch(item.x),
          y: inch(item.y),
          w: inch(item.w),
          h: inch(item.h),
          fontFace: PPTX_TITLE_FONT,
          fontSize: pxToPt(item.size),
          bold: !!item.bold,
          color: item.color,
          align: item.align ?? "left",
          valign: item.valign ?? "middle",
          margin: 0,
          wrap: true,
          ...item.lineHeight && item.size ? { lineSpacingMultiple: Number((item.lineHeight / item.size).toFixed(2)) } : {}
        });
      }
    } else if (item.type === "image") {
      if (rasterizeText) {
        const svg = item.page.getSvg ? item.page.getSvg() : item.page.svg;
        const png = renderSvgToPng(svg, item.page.width * 2, fontFiles);
        slide.addImage({
          data: `data:image/png;base64,${Buffer.from(png).toString("base64")}`,
          x: inch(item.x),
          y: inch(item.y),
          w: inch(item.page.width),
          h: inch(item.page.height)
        });
      } else {
        drawRichPagePptx(slide, item.page, item.x, item.y);
      }
    }
  }
  if (rasterizeText && textItems.length) {
    const padX = 4;
    const padY = 8;
    const minX = Math.max(0, Math.floor(Math.min(...textItems.map((it) => it.x)) - padX));
    const minY = Math.max(0, Math.floor(Math.min(...textItems.map((it) => it.y)) - padY));
    const maxX = Math.min(SLIDE_W, Math.ceil(Math.max(...textItems.map((it) => it.x + it.w)) + padX));
    const maxY = Math.min(SLIDE_H, Math.ceil(Math.max(...textItems.map((it) => it.y + it.h)) + padY));
    const svgW = Math.max(16, maxX - minX);
    const svgH = Math.max(16, maxY - minY);
    const elems = textItems.flatMap((it) => textItemToSvgElements(it, { offsetX: minX, offsetY: minY }));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">${elems.join("")}</svg>`;
    const png = renderSvgToPng(svg, svgW * 2, fontFiles);
    slide.addImage({
      data: `data:image/png;base64,${Buffer.from(png).toString("base64")}`,
      x: inch(minX),
      y: inch(minY),
      w: inch(svgW),
      h: inch(svgH)
    });
  }
}
function sceneToSvg(items, theme) {
  const parts = [`<rect width="${SLIDE_W}" height="${SLIDE_H}" fill="#${theme.background}"/>`];
  for (const item of items) {
    if (item.type === "bg-image") {
      parts.push(`<image href="${item.data}" x="0" y="0" width="${SLIDE_W}" height="${SLIDE_H}" preserveAspectRatio="xMidYMid slice"/>`);
    } else if (item.type === "pic") {
      parts.push(`<image href="${item.data}" x="${item.x}" y="${item.y}" width="${item.w}" height="${item.h}"/>`);
    } else if (item.type === "poly") {
      const fill = item.fill ? `#${item.fill}` : "none";
      const stroke = item.stroke ? ` stroke="#${item.stroke}" stroke-width="${item.strokeWidth}" stroke-linejoin="round"` : "";
      parts.push(`<polygon points="${item.points.map((pt) => pt.join(",")).join(" ")}" fill="${fill}"${stroke}/>`);
    } else if (item.type === "line") {
      const dash = item.dash === "dash" ? ' stroke-dasharray="3 5"' : "";
      parts.push(`<line x1="${item.x1}" y1="${item.y1}" x2="${item.x2}" y2="${item.y2}" stroke="#${item.color}" stroke-width="${item.width}"${dash}/>`);
    } else if (item.type === "dot") {
      const fill = item.fill ? `#${item.fill}` : "none";
      const stroke = item.stroke ? ` stroke="#${item.stroke}" stroke-width="${item.strokeWidth ?? 1.5}"` : "";
      parts.push(`<circle cx="${item.cx}" cy="${item.cy}" r="${item.r}" fill="${fill}"${stroke}/>`);
    } else if (item.type === "text") {
      parts.push(...textItemToSvgElements(item));
    } else if (item.type === "image") {
      const svg = item.page.getSvg ? item.page.getSvg() : item.page.svg;
      const inner = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
      parts.push(`<g transform="translate(${item.x}, ${item.y})">${inner}</g>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SLIDE_W}" height="${SLIDE_H}" viewBox="0 0 ${SLIDE_W} ${SLIDE_H}">${parts.join("")}</svg>`;
}
function renderSvgToPng(svg, widthPx, fontFiles = []) {
  return new Resvg(svg, {
    fitTo: { mode: "width", value: Math.max(1, Math.round(widthPx)) },
    // 已内置完整中英文字体时关闭系统字体扫描，避免 200+ 页大试卷反复枚举系统字体导致超时或内存飙升
    font: { loadSystemFonts: fontFiles.length === 0, ...fontFiles.length ? { fontFiles } : {} }
  }).render().asPng();
}
function renderMathSvgToPng(metrics, drawWidth, drawHeight) {
  const w = Math.max(2, Number(drawWidth) || 24);
  const h = Math.max(2, Number(drawHeight) || 16);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w.toFixed(1)}" height="${h.toFixed(1)}" viewBox="${metrics.viewBox}" overflow="visible">${metrics.inner}</svg>`;
  return new Resvg(svg, {
    fitTo: { mode: "width", value: Math.max(4, Math.round(w * 2)) },
    font: { loadSystemFonts: false }
  }).render().asPng();
}
function convertFormulaToSvgMetrics(formula, display, fontSize, colorHex) {
  const cleaned = sanitizeMath(formula);
  const node = mathDocument.convert(cleaned, { display });
  const outer = adaptor.outerHTML(node);
  if (outer.includes('data-mml-node="merror"')) return null;
  const start = outer.indexOf("<svg");
  const end = outer.lastIndexOf("</svg>");
  if (start < 0 || end <= start) return null;
  let svg = outer.slice(start, end + 6);
  const wMatch = svg.match(/\bwidth="([\d.]+)ex"/);
  const hMatch = svg.match(/\bheight="([\d.]+)ex"/);
  const vaMatch = svg.match(/vertical-align:\s*(-?[\d.]+)ex/);
  const vbMatch = svg.match(/\bviewBox="([^"]+)"/);
  const exPx = fontSize * (display ? 0.52 : 0.46);
  const widthPx = (Number(wMatch?.[1]) || 4) * exPx;
  const heightPx = (Number(hMatch?.[1]) || 2) * exPx;
  const valignEx = Number(vaMatch?.[1]) || 0;
  const descentPx = Math.max(0, -valignEx * exPx);
  const ascentPx = Math.max(fontSize * 0.72, heightPx - descentPx);
  const innerStart = svg.indexOf(">") + 1;
  const innerEnd = svg.lastIndexOf("</svg>");
  const inner = svg.slice(innerStart, innerEnd).replace(/currentColor/g, `#${colorHex}`);
  return {
    viewBox: vbMatch?.[1] ?? `0 0 ${Math.round(widthPx * 100)} ${Math.round(heightPx * 100)}`,
    widthPx,
    heightPx,
    ascentPx,
    descentPx,
    inner
  };
}
function estimateCharWidth(ch, fontSize) {
  if (/[\u3000-\u9fff\uff00-\uffef]/.test(ch)) return fontSize * 1.02;
  if (ch === " ") return fontSize * 0.32;
  if (/[ilI1.,;:!'|]/.test(ch)) return fontSize * 0.3;
  if (/[MWmw@#%&]/.test(ch)) return fontSize * 0.82;
  if (/[A-Z]/.test(ch)) return fontSize * 0.66;
  return fontSize * 0.54;
}
function tokenizeTextForWrap(text, fontSize, colorHex, bold = false) {
  const atoms = [];
  let buffer = "";
  const flush = () => {
    if (!buffer) return;
    let w = 0;
    for (const ch of buffer) w += estimateCharWidth(ch, fontSize) * (bold ? 1.04 : 1);
    atoms.push({ kind: "text", text: buffer, width: w, ascent: fontSize * 0.86, descent: fontSize * 0.24, fontSize, color: colorHex, bold });
    buffer = "";
  };
  for (const ch of String(text ?? "")) {
    if (/[\u3000-\u9fff\uff00-\uffef]/.test(ch)) {
      flush();
      atoms.push({ kind: "text", text: ch, width: estimateCharWidth(ch, fontSize) * (bold ? 1.04 : 1), ascent: fontSize * 0.86, descent: fontSize * 0.24, fontSize, color: colorHex, bold });
    } else if (ch === " ") {
      buffer += ch;
      flush();
    } else {
      buffer += ch;
    }
  }
  flush();
  return atoms;
}
function layoutBlocksToLines(blocks, maxWidth, fontSize, defaultColor) {
  const lines = [];
  const lineGap = Math.round(fontSize * 0.42);
  const paraGap = Math.round(fontSize * 0.5);
  let nextParaId = 0;
  for (const [blockIdx, block] of blocks.entries()) {
    const color = stripHash(block.color ?? defaultColor);
    const indent = block.indent ?? 0;
    const normalized = String(block.text ?? "").replace(/\$\$([\s\S]+?)\$\$/g, (_, f) => `$$${f.replace(/\s*\r?\n\s*/g, " ").trim()}$$`).replace(/\\\[([\s\S]+?)\\\]/g, (_, f) => `\\[${f.replace(/\s*\r?\n\s*/g, " ").trim()}\\]`).replace(/\\(?:textbf|textit|emph)\{((?:[^{}]|\{[^{}]*\})*)\}/g, (_, inner) => inner);
    const paragraphs = normalized.split(/\r?\n/);
    for (const [pIdx, para] of paragraphs.entries()) {
      const trimmed = para.trim();
      if (!trimmed && !(pIdx === 0 && block.label)) continue;
      const paraId = ++nextParaId;
      const atoms = [];
      if (pIdx === 0 && block.label) {
        atoms.push(...tokenizeTextForWrap(block.label, fontSize, stripHash(block.labelColor ?? color), true));
      }
      const segments = para.split(MATH_SPLIT_RE);
      for (const seg of segments) {
        if (!seg) continue;
        if (seg.startsWith("$") && seg.endsWith("$") || seg.startsWith("\\[") || seg.startsWith("\\(")) {
          const display = seg.startsWith("$$") || seg.startsWith("\\[");
          const formula = stripMathDelimiters(seg);
          let metrics = null;
          try {
            metrics = convertFormulaToSvgMetrics(formula, display, fontSize, color);
          } catch {
          }
          if (metrics) {
            if (display) {
              atoms.push({ kind: "display-math", metrics, color });
            } else {
              const avail = maxWidth - indent - 12;
              let scale = 1;
              if (metrics.widthPx > avail) scale = avail / metrics.widthPx;
              atoms.push({
                kind: "inline-math",
                metrics,
                width: metrics.widthPx * scale + 4,
                height: metrics.heightPx * scale,
                ascent: metrics.ascentPx * scale,
                descent: metrics.descentPx * scale,
                drawWidth: metrics.widthPx * scale,
                drawHeight: metrics.heightPx * scale
              });
            }
          } else {
            atoms.push(...tokenizeTextForWrap(formula, fontSize, color, false));
          }
        } else {
          const cleanText = seg.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1");
          atoms.push(...tokenizeTextForWrap(cleanText, fontSize, color, false));
        }
      }
      let curItems = [];
      let curX = indent;
      let curAscent = fontSize * 0.9;
      let curDescent = fontSize * 0.25;
      const pushLine = (extraBottom = lineGap) => {
        if (!curItems.length) return;
        lines.push({ items: curItems, ascent: curAscent, descent: curDescent, gapAfter: extraBottom, paraId, indent });
        curItems = [];
        curX = indent;
        curAscent = fontSize * 0.9;
        curDescent = fontSize * 0.25;
      };
      for (const atom of atoms) {
        if (atom.kind === "display-math") {
          pushLine(Math.round(fontSize * 0.35));
          const m = atom.metrics;
          const avail = maxWidth - indent;
          const scale = m.widthPx > avail ? avail / m.widthPx : 1;
          const dw = m.widthPx * scale;
          const dh = m.heightPx * scale;
          const cx = indent + Math.max(0, (avail - dw) / 2);
          lines.push({
            items: [{ kind: "inline-math", x: cx, metrics: m, drawWidth: dw, drawHeight: dh, ascent: dh, descent: 0 }],
            ascent: dh,
            descent: 0,
            gapAfter: Math.round(fontSize * 0.45),
            paraId: ++nextParaId,
            indent
          });
          continue;
        }
        if (curItems.length && curX + atom.width > maxWidth) {
          pushLine(lineGap);
        }
        curItems.push({ ...atom, x: curX });
        curX += atom.width;
        curAscent = Math.max(curAscent, atom.ascent);
        curDescent = Math.max(curDescent, atom.descent);
      }
      pushLine(pIdx === paragraphs.length - 1 ? paraGap : lineGap);
    }
    if (blockIdx < blocks.length - 1 && lines.length) {
      lines[lines.length - 1].gapAfter = Math.max(lines[lines.length - 1].gapAfter, Math.round(fontSize * 0.65));
    }
  }
  return lines;
}
function renderLinesToSvg(lines, maxWidth) {
  let y = 4;
  const chunks = [];
  for (const line of lines) {
    const baseline = y + line.ascent;
    let textBuf = null;
    const flushText = () => {
      if (!textBuf) return;
      const bodyFont = textBuf.bold ? CJK_BOLD_FALLBACK : CJK_REG_FALLBACK;
      chunks.push(`<text x="${textBuf.x.toFixed(1)}" y="${baseline.toFixed(1)}" font-family="${bodyFont}" font-size="${textBuf.fontSize}" fill="#${textBuf.color}">${escapeHtml(textBuf.text)}</text>`);
      textBuf = null;
    };
    for (const item of line.items) {
      if (item.kind === "text") {
        if (textBuf && textBuf.color === item.color && textBuf.bold === item.bold && textBuf.fontSize === item.fontSize) {
          textBuf.text += item.text;
        } else {
          flushText();
          textBuf = { x: item.x, text: item.text, color: item.color, bold: item.bold, fontSize: item.fontSize };
        }
      } else if (item.kind === "inline-math") {
        flushText();
        const top = baseline - item.ascent;
        chunks.push(`<svg x="${(item.x + 1).toFixed(1)}" y="${top.toFixed(1)}" width="${item.drawWidth.toFixed(1)}" height="${item.drawHeight.toFixed(1)}" viewBox="${item.metrics.viewBox}" overflow="visible">${item.metrics.inner}</svg>`);
      }
    }
    flushText();
    y = baseline + line.descent + line.gapAfter;
  }
  const height = Math.max(40, Math.ceil(y + 4));
  return {
    width: maxWidth,
    height,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${maxWidth}" height="${height}" viewBox="0 0 ${maxWidth} ${height}">${chunks.join("")}</svg>`
  };
}
function buildRichPage(lines, maxWidth) {
  let y = 4;
  for (const line of lines) {
    y += line.ascent + line.descent + line.gapAfter;
  }
  const height = Math.max(40, Math.ceil(y + 4));
  let cachedSvg = null;
  return {
    width: maxWidth,
    height,
    lines,
    getSvg() {
      if (cachedSvg === null) cachedSvg = renderLinesToSvg(lines, maxWidth).svg;
      return cachedSvg;
    }
  };
}
function composeRichPages(blocks, { maxWidth = 1160, maxHeight = 520, preferredFontSize = 23, minFontSize = 16, defaultColor = "1F2937" }) {
  const candidates = [];
  for (let fs9 = preferredFontSize; fs9 >= minFontSize; fs9 -= 2) candidates.push(fs9);
  if (candidates.at(-1) !== minFontSize) candidates.push(minFontSize);
  let chosenLines = null;
  for (const fs9 of candidates) {
    const lines = layoutBlocksToLines(blocks, maxWidth, fs9, defaultColor);
    const totalH = lines.reduce((sum, line) => sum + line.ascent + line.descent + line.gapAfter, 8);
    chosenLines = lines;
    if (totalH <= maxHeight) {
      return [buildRichPage(lines, maxWidth)];
    }
  }
  const pages = [];
  let bucket = [];
  let bucketH = 8;
  for (const line of chosenLines ?? []) {
    const lineH = line.ascent + line.descent + line.gapAfter;
    if (bucket.length && bucketH + lineH > maxHeight) {
      pages.push(buildRichPage(bucket, maxWidth));
      bucket = [];
      bucketH = 8;
    }
    bucket.push(line);
    bucketH += lineH;
  }
  if (bucket.length) pages.push(buildRichPage(bucket, maxWidth));
  return pages.length ? pages : [buildRichPage([], maxWidth)];
}
function extractLatexErrorSummary(compileLog, nativeLog, texBaseName = "") {
  const source = `${compileLog || ""}
${nativeLog || ""}`;
  const lines = source.split(/\r?\n/);
  const escapedTex = texBaseName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const fileLineRe = escapedTex ? new RegExp(`${escapedTex}:\\d+:`, "i") : /\.tex:\d+:/i;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    if (line.startsWith("! ") || fileLineRe.test(line)) {
      const snippet = [line];
      for (let k = i + 1; k < Math.min(lines.length, i + 4); k++) {
        const next = lines[k].trim();
        if (!next) break;
        if (/^l\.\d+|^<|^\s*See the |not found|Undefined|Missing|Emergency/i.test(next) || snippet.length < 2) {
          snippet.push(next);
        }
      }
      return snippet.join(" | ").slice(0, 320);
    }
  }
  const fallback = lines.map((l) => l.trim()).filter((l) => /Error|Fatal|not found|Emergency stop/i.test(l)).slice(0, 2);
  return fallback.join(" | ").slice(0, 320);
}
async function firstExistingPath(candidates) {
  for (const candidate of candidates) {
    try {
      await fs5.access(candidate);
      return candidate;
    } catch {
    }
  }
  throw new Error(`\u7F3A\u5C11\u5FC5\u9700\u8D44\u6E90\u6587\u4EF6\uFF1A${candidates.join(", ")}`);
}
function safeTemplatePath(root, relative) {
  if (!relative || relative.includes("\\") || path5.posix.isAbsolute(relative) || relative.split("/").some((part) => !part || part === "." || part === "..")) {
    throw new Error(`\u81EA\u5B9A\u4E49\u6A21\u677F\u8DEF\u5F84\u975E\u6CD5\uFF1A${relative}`);
  }
  const resolvedRoot = path5.resolve(root);
  const file = path5.resolve(resolvedRoot, ...relative.split("/"));
  if (!file.startsWith(resolvedRoot + path5.sep)) throw new Error("\u81EA\u5B9A\u4E49\u6A21\u677F\u8DEF\u5F84\u8D85\u51FA\u76EE\u5F55\u8303\u56F4");
  return file;
}
function interpolateTemplate(source, values) {
  if (typeof source !== "string" || !/{{(?:document|body|title|schoolTerm|examDate|mode)}}/.test(source)) {
    throw new Error("\u81EA\u5B9A\u4E49\u6A21\u677F\u5FC5\u987B\u5305\u542B\u6709\u6548\u7684 {{...}} \u5360\u4F4D\u7B26");
  }
  return source.replace(
    /{{(document|body|title|schoolTerm|examDate|mode)}}/g,
    (_, key) => values[key] ?? ""
  );
}
function stripHash(hex) {
  return String(hex ?? "").replace(/^#/, "");
}
function truncateText(text, maxLen) {
  const s = String(text ?? "").trim();
  return s.length > maxLen ? `${s.slice(0, maxLen)}\u2026` : s;
}
function originLabel(origin) {
  return { official: "\u5B98\u65B9\u6807\u7B54", community: "\u793E\u533A\u8BE6\u89E3", ai: "AI \u63A8\u5BFC" }[origin] ?? "\u53C2\u8003\u7B54\u6848";
}
function typeLabel(type) {
  return { single: "\u5355\u9009\u9898", multi: "\u591A\u9009\u9898", blank: "\u586B\u7A7A\u9898", solve: "\u89E3\u7B54\u9898", proof: "\u8BC1\u660E\u9898" }[type] ?? "\u89E3\u7B54\u9898";
}
function chineseNumber(value) {
  return ["\u96F6", "\u4E00", "\u4E8C", "\u4E09", "\u56DB", "\u4E94", "\u516D", "\u4E03", "\u516B", "\u4E5D", "\u5341", "\u5341\u4E00", "\u5341\u4E8C"][value] ?? String(value);
}
function isValidLatexImageHeader(buf) {
  if (buf[0] === 137 && buf[1] === 80 && buf[2] === 78 && buf[3] === 71) return true;
  if (buf[0] === 255 && buf[1] === 216 && buf[2] === 255) return true;
  if (buf[0] === 37 && buf[1] === 80 && buf[2] === 68 && buf[3] === 70) return true;
  return false;
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// src/host/sources.js
import fs6 from "node:fs/promises";
import path6 from "node:path";
import { createHash as createHash2, randomUUID as randomUUID5 } from "node:crypto";
var OFFICIAL_SOURCE = {
  source_id: "ustc-official",
  name: "\u4E2D\u79D1\u5927\u516C\u5F00\u9898\u5E93\uFF08GitHub\uFF09",
  transport: "github-raw",
  location: "DDNdles/USTC-Question-Bank",
  ref: "main"
};
var USTC_GITLAB_SOURCE = {
  source_id: "ustc-gitlab",
  name: "\u4E2D\u79D1\u5927\u516C\u5F00\u9898\u5E93\uFF08USTC Git \u955C\u50CF\uFF09",
  transport: "http-manifest",
  location: "https://git.ustc.edu.cn/zzl_stella05/USTC-Question-Bank/-/raw/main/",
  ref: null
};
var MIRROR_GROUPS = [
  ["ustc-gitlab", "ustc-official"]
];
function mirrorPeers(sourceId) {
  for (const group of MIRROR_GROUPS) {
    if (group.includes(sourceId)) return group.filter((id) => id !== sourceId);
  }
  return [];
}
function hash(content) {
  return createHash2("sha256").update(content).digest("hex");
}
function json(content, label) {
  try {
    return JSON.parse(content.toString("utf8"));
  } catch (error) {
    throw new Error(`${label} is not valid JSON: ${error.message}`);
  }
}
function assertSourceId(sourceId) {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(sourceId)) {
    throw new Error("source_id must be 1-64 URL-safe characters");
  }
}
function normalizeTransport(input) {
  const aliases = { github: "github-raw", http: "http-manifest", local: "local-dir" };
  const transport = aliases[input.transport] ?? input.transport;
  if (!["github-raw", "http-manifest", "local-dir", "git"].includes(transport)) {
    throw new Error(`Unsupported source transport: ${input.transport}`);
  }
  return transport;
}
var SourceService = class {
  constructor({ db, dataDir, mirrorBaseUrl = "", subprocess }) {
    this.db = db;
    this.dataDir = dataDir;
    this.mirrorBaseUrl = mirrorBaseUrl;
    this.subprocess = subprocess;
  }
  async initialize() {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const statement = this.db.prepare(`
      INSERT INTO sources(source_id,name,transport,location,ref,created_at)
      VALUES(?,?,?,?,?,?)
      ON CONFLICT(source_id) DO NOTHING
    `);
    statement.run(
      USTC_GITLAB_SOURCE.source_id,
      USTC_GITLAB_SOURCE.name,
      USTC_GITLAB_SOURCE.transport,
      USTC_GITLAB_SOURCE.location,
      USTC_GITLAB_SOURCE.ref,
      now
    );
    statement.run(
      OFFICIAL_SOURCE.source_id,
      OFFICIAL_SOURCE.name,
      OFFICIAL_SOURCE.transport,
      OFFICIAL_SOURCE.location,
      OFFICIAL_SOURCE.ref,
      now
    );
    statement.run(
      "local-personal",
      "\u4E2A\u4EBA\u9519\u9898\u5E93",
      "personal",
      path6.join(this.dataDir, "personal"),
      null,
      now
    );
    this.db.prepare(`UPDATE sources SET name='\u4E2D\u79D1\u5927\u516C\u5F00\u9898\u5E93\uFF08GitHub\uFF09' WHERE source_id='ustc-official' AND name IN ('USTC-Question-Bank','\u4E2D\u79D1\u5927\u516C\u5F00\u9898\u5E93')`).run();
    this.db.prepare(`UPDATE sources SET name='\u4E2A\u4EBA\u9519\u9898\u5E93' WHERE source_id='local-personal' AND name='Personal mistakes'`).run();
    const mirrorDups = this.db.prepare(`
      SELECT a.code, a.installed_at AS gitlab_at, b.installed_at AS github_at
      FROM courses a
      JOIN courses b ON a.code = b.code
      WHERE a.source_id='ustc-gitlab' AND a.installed=1
        AND b.source_id='ustc-official' AND b.installed=1
    `).all();
    if (mirrorDups.length) {
      transaction(this.db, () => {
        for (const dup of mirrorDups) {
          const dropSource = String(dup.gitlab_at ?? "") >= String(dup.github_at ?? "") ? "ustc-official" : "ustc-gitlab";
          this.db.prepare("DELETE FROM questions_fts WHERE source_id=? AND course_code=?").run(dropSource, dup.code);
          this.db.prepare("DELETE FROM questions WHERE source_id=? AND course_code=?").run(dropSource, dup.code);
          this.db.prepare("DELETE FROM taxonomy WHERE source_id=? AND course_code=?").run(dropSource, dup.code);
          this.db.prepare("UPDATE courses SET installed=0, installed_at=NULL WHERE source_id=? AND code=?").run(dropSource, dup.code);
        }
      });
    }
    await fs6.mkdir(path6.join(this.dataDir, "personal", "courses"), { recursive: true });
    return this.list();
  }
  remove(sourceId) {
    assertSourceId(sourceId);
    if (sourceId === "ustc-official" || sourceId === "ustc-gitlab" || sourceId === "local-personal") {
      throw new Error("\u5185\u7F6E\u9898\u5E93\u6E90\u4E0D\u53EF\u5220\u9664");
    }
    const changes = this.db.prepare("DELETE FROM sources WHERE source_id=?").run(sourceId).changes;
    this.db.prepare("DELETE FROM questions_fts WHERE source_id=?").run(sourceId);
    return changes > 0;
  }
  list() {
    const rows = this.db.prepare(`
      SELECT s.source_id, s.name, s.transport, s.location, s.data_version, s.last_synced_at,
        c.code AS course_code, c.name AS course_name, c.total_questions, c.installed, c.installed_at,
        c.meta_sha256, c.taxonomy_sha256, c.questions_sha256
      FROM sources s LEFT JOIN courses c USING(source_id)
      ORDER BY s.source_id, c.code
    `).all();
    const byExactHash = /* @__PURE__ */ new Map();
    const byCode = /* @__PURE__ */ new Map();
    for (const row of rows) {
      if (!row.course_code || !row.installed || row.source_id === "local-personal") continue;
      if (row.questions_sha256) {
        const key = `${row.course_code}\0${row.questions_sha256}\0${row.taxonomy_sha256 ?? ""}`;
        if (!byExactHash.has(key)) byExactHash.set(key, row);
      }
      const list = byCode.get(row.course_code) ?? [];
      list.push(row);
      byCode.set(row.course_code, list);
    }
    return rows.map((row) => {
      let installed_elsewhere = false;
      let installed_via_source_id = null;
      let installed_via_source_name = null;
      let update_available = false;
      if (row.course_code && !row.installed && row.source_id !== "local-personal") {
        const exactKey = row.questions_sha256 ? `${row.course_code}\0${row.questions_sha256}\0${row.taxonomy_sha256 ?? ""}` : null;
        const exact = exactKey ? byExactHash.get(exactKey) : null;
        if (exact && exact.source_id !== row.source_id) {
          installed_elsewhere = true;
          installed_via_source_id = exact.source_id;
          installed_via_source_name = exact.name;
        } else {
          const peers = new Set(mirrorPeers(row.source_id));
          const peerMatch = (byCode.get(row.course_code) ?? []).find((other) => peers.has(other.source_id));
          if (peerMatch) {
            installed_elsewhere = true;
            installed_via_source_id = peerMatch.source_id;
            installed_via_source_name = peerMatch.name;
            update_available = Boolean(
              row.questions_sha256 && peerMatch.questions_sha256 && row.questions_sha256 !== peerMatch.questions_sha256
            );
          }
        }
      }
      return {
        ...row,
        installed_elsewhere,
        installed_via_source_id,
        installed_via_source_name,
        update_available
      };
    });
  }
  async add(input, signal) {
    const rawId = String(input.source_id ?? "").trim() || `src-${randomUUID5().slice(0, 8)}`;
    assertSourceId(rawId);
    if (rawId === "local-personal") throw new Error("\u8BE5\u6807\u8BC6\u4E3A\u7CFB\u7EDF\u4FDD\u7559\u540D\u79F0");
    const transport = normalizeTransport(input);
    const source = {
      source_id: rawId,
      name: String(input.name ?? "").trim() || rawId,
      transport,
      location: String(input.location ?? "").trim(),
      ref: input.ref || (transport === "github-raw" || transport === "git" ? "main" : null),
      mirror_url: input.mirror_url ?? null,
      created_at: (/* @__PURE__ */ new Date()).toISOString()
    };
    if (!source.location) throw new Error("\u8BF7\u586B\u5199\u9898\u5E93\u5730\u5740\u6216\u672C\u673A\u76EE\u5F55\u8DEF\u5F84");
    const manifest = await this.loadManifest(source, signal);
    this.db.prepare(`
      INSERT INTO sources(source_id,name,transport,location,ref,mirror_url,asset_base_url,
        manifest_json,data_version,created_at)
      VALUES(?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(source_id) DO UPDATE SET name=excluded.name, transport=excluded.transport,
        location=excluded.location, ref=excluded.ref, mirror_url=excluded.mirror_url,
        asset_base_url=excluded.asset_base_url, manifest_json=excluded.manifest_json,
        data_version=excluded.data_version
    `).run(
      source.source_id,
      source.name,
      source.transport,
      source.location,
      source.ref,
      source.mirror_url,
      manifest.asset_base_url,
      JSON.stringify(manifest),
      manifest.data_version,
      source.created_at
    );
    transaction(this.db, () => this.cacheManifestCourses(source.source_id, manifest));
    return { source_id: source.source_id, name: source.name, courses: manifest.courses };
  }
  async inspect(sourceId, signal) {
    assertSourceId(sourceId);
    const source = this.db.prepare("SELECT * FROM sources WHERE source_id=?").get(sourceId);
    if (!source) throw new Error(`Unknown source: ${sourceId}`);
    if (source.transport === "personal") throw new Error("Personal source does not have a remote manifest");
    const manifest = assertManifest(await this.loadManifest(source, signal));
    this.db.prepare("UPDATE sources SET manifest_json=?,data_version=?,asset_base_url=? WHERE source_id=?").run(JSON.stringify(manifest), manifest.data_version, manifest.asset_base_url, sourceId);
    transaction(this.db, () => this.cacheManifestCourses(sourceId, manifest));
    return { source_id: sourceId, courses: manifest.courses };
  }
  cacheManifestCourses(sourceId, manifest) {
    const insert = this.db.prepare(`
      INSERT INTO courses(source_id,code,name,name_en,department,category,description,total_questions,
        meta_json,meta_sha256,taxonomy_sha256,questions_sha256,installed)
      VALUES(?,?,?,?,?,?,?,?,'{}',?,?,?,0)
      ON CONFLICT(source_id,code) DO UPDATE SET
        name=excluded.name,name_en=excluded.name_en,department=excluded.department,category=excluded.category,
        total_questions=excluded.total_questions,meta_sha256=excluded.meta_sha256,
        taxonomy_sha256=excluded.taxonomy_sha256,questions_sha256=excluded.questions_sha256
    `);
    for (const course of manifest.courses) {
      insert.run(
        sourceId,
        course.code,
        course.name,
        course.name_en,
        course.department,
        course.category,
        "",
        course.total,
        course.sha256.meta,
        course.sha256.taxonomy,
        course.sha256.questions
      );
    }
  }
  async sync(sourceId, courseCodes, signal) {
    assertSourceId(sourceId);
    const source = this.db.prepare("SELECT * FROM sources WHERE source_id=?").get(sourceId);
    if (!source) throw new Error(`Unknown source: ${sourceId}`);
    if (source.transport === "personal") throw new Error("Personal source is written through mistake confirmation");
    const manifest = assertManifest(await this.loadManifest(source, signal));
    const selected = courseCodes?.length ? manifest.courses.filter((course) => courseCodes.includes(course.code)) : [];
    const missing = (courseCodes ?? []).filter((code) => !manifest.courses.some((course) => course.code === code));
    if (missing.length) throw new Error(`Unknown course(s) in source ${sourceId}: ${missing.join(", ")}`);
    if (!selected.length) throw new Error("Select at least one course to sync");
    const root = path6.join(this.dataDir, "cache", sourceId);
    const updates = [];
    for (const course of selected) {
      if (signal?.aborted) throw signal.reason ?? new Error("Sync was cancelled");
      if (source.transport === "git") await this.materializeGit(source, signal, course.paths);
      const [metaBytes, taxonomyBytes, questionBytes] = await Promise.all([
        this.readFile(source, course.paths.meta, signal),
        this.readFile(source, course.paths.taxonomy, signal),
        this.readFile(source, course.paths.questions, signal)
      ]);
      for (const field of ["meta", "taxonomy", "questions"]) {
        const bytes = { meta: metaBytes, taxonomy: taxonomyBytes, questions: questionBytes }[field];
        if (hash(bytes) !== course.sha256[field]) {
          throw new Error(`SHA-256 mismatch for ${course.code}/${field}; nothing was installed`);
        }
      }
      const meta = assertMeta(json(metaBytes, `${course.code} meta.json`), course.code);
      const taxonomy = assertTaxonomy(json(taxonomyBytes, `${course.code} taxonomy.json`), course.code);
      const questions = [];
      for (const [index, line] of questionBytes.toString("utf8").split(/\r?\n/).entries()) {
        if (!line.trim()) continue;
        let question2;
        try {
          question2 = JSON.parse(line);
        } catch (error) {
          throw new Error(`${course.code} questions.jsonl line ${index + 1} is invalid JSON: ${error.message}`);
        }
        assertQuestion(question2, course.code);
        const knownKps = new Set(taxonomy.nodes.map((node) => node.id));
        const invalidKp = question2.tags.kp_ids.find((id) => !knownKps.has(id));
        if (invalidKp) throw new Error(`${course.code} question ${question2.id} references unknown taxonomy node ${invalidKp}`);
        questions.push(question2);
      }
      if (questions.length !== course.total) {
        throw new Error(`${course.code} expected ${course.total} questions, found ${questions.length}`);
      }
      const assets = await this.loadAssets(source, manifest, course, questions, signal);
      updates.push({ course, meta, taxonomy, questions, metaBytes, taxonomyBytes, questionBytes, assets });
    }
    const cacheRoot = path6.join(root, "courses");
    const tempRoot = path6.join(root, `.sync-${randomUUID5()}`);
    await fs6.mkdir(tempRoot, { recursive: true });
    const backupRoot = path6.join(root, `.backup-${randomUUID5()}`);
    const swaps = [];
    try {
      for (const update of updates) {
        const dir = path6.join(tempRoot, update.course.code);
        await fs6.mkdir(dir, { recursive: true });
        await fs6.writeFile(path6.join(dir, "meta.json"), update.metaBytes);
        await fs6.writeFile(path6.join(dir, "taxonomy.json"), update.taxonomyBytes);
        await fs6.writeFile(path6.join(dir, "questions.jsonl"), update.questionBytes);
        for (const asset of update.assets) {
          const target = path6.join(dir, ...asset.relative.split("/"));
          await fs6.mkdir(path6.dirname(target), { recursive: true });
          await fs6.writeFile(target, asset.bytes);
        }
      }
      await fs6.mkdir(cacheRoot, { recursive: true });
      await fs6.mkdir(backupRoot, { recursive: true });
      for (const update of updates) {
        const finalDir = path6.join(cacheRoot, update.course.code);
        const stagedDir = path6.join(tempRoot, update.course.code);
        const backupDir = path6.join(backupRoot, update.course.code);
        const existed = await fs6.stat(finalDir).then(() => true, () => false);
        if (existed) await fs6.rename(finalDir, backupDir);
        const swap = { finalDir, backupDir, existed };
        swaps.push(swap);
        await fs6.rename(stagedDir, finalDir);
      }
      const manifestPath = path6.join(root, "manifest.json");
      const stagedManifest = path6.join(tempRoot, "manifest.json");
      const backupManifest = path6.join(backupRoot, "manifest.json");
      await fs6.writeFile(stagedManifest, JSON.stringify(manifest, null, 2));
      const manifestExisted = await fs6.stat(manifestPath).then(() => true, () => false);
      if (manifestExisted) await fs6.rename(manifestPath, backupManifest);
      swaps.push({ finalDir: manifestPath, backupDir: backupManifest, existed: manifestExisted });
      await fs6.rename(stagedManifest, manifestPath);
      transaction(this.db, () => {
        for (const update of updates) {
          this.replaceCourse(sourceId, update);
        }
        this.db.prepare("UPDATE sources SET manifest_json=?, data_version=?, asset_base_url=?, last_synced_at=? WHERE source_id=?").run(
          JSON.stringify(manifest),
          manifest.data_version,
          manifest.asset_base_url,
          (/* @__PURE__ */ new Date()).toISOString(),
          sourceId
        );
      });
      await fs6.rm(backupRoot, { recursive: true, force: true }).catch(() => {
      });
    } catch (error) {
      for (const swap of [...swaps].reverse()) {
        await fs6.rm(swap.finalDir, { recursive: true, force: true }).catch(() => {
        });
        if (swap.existed) await fs6.rename(swap.backupDir, swap.finalDir).catch(() => {
        });
      }
      await fs6.rm(tempRoot, { recursive: true, force: true });
      await fs6.rm(backupRoot, { recursive: true, force: true });
      throw error;
    }
    return updates.map(({ course, questions }) => ({
      source_id: sourceId,
      course_code: course.code,
      question_count: questions.length,
      sha256_verified: true
    }));
  }
  replaceCourse(sourceId, update) {
    const { course, meta, taxonomy, questions } = update;
    for (const peerId of mirrorPeers(sourceId)) {
      this.db.prepare("DELETE FROM questions_fts WHERE source_id=? AND course_code=?").run(peerId, course.code);
      this.db.prepare("DELETE FROM questions WHERE source_id=? AND course_code=?").run(peerId, course.code);
      this.db.prepare("DELETE FROM taxonomy WHERE source_id=? AND course_code=?").run(peerId, course.code);
      this.db.prepare("UPDATE courses SET installed=0, installed_at=NULL WHERE source_id=? AND code=?").run(peerId, course.code);
    }
    this.db.prepare("DELETE FROM questions_fts WHERE source_id=? AND course_code=?").run(sourceId, course.code);
    this.db.prepare("DELETE FROM courses WHERE source_id=? AND code=?").run(sourceId, course.code);
    this.db.prepare(`
      INSERT INTO courses(source_id,code,name,name_en,department,category,description,total_questions,
        meta_json,meta_sha256,taxonomy_sha256,questions_sha256,installed,installed_at)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?,1,?)
    `).run(
      sourceId,
      course.code,
      course.name,
      course.name_en,
      course.department,
      course.category,
      meta.description ?? "",
      questions.length,
      JSON.stringify(meta),
      course.sha256.meta,
      course.sha256.taxonomy,
      course.sha256.questions,
      (/* @__PURE__ */ new Date()).toISOString()
    );
    const addNode = this.db.prepare(`
      INSERT INTO taxonomy(source_id,course_code,kp_id,parent_id,level,name,chapter_ref)
      VALUES(?,?,?,?,?,?,?)
    `);
    for (const node of taxonomy.nodes) {
      addNode.run(sourceId, course.code, node.id, node.parent_id, node.level, node.name, node.chapter_ref);
    }
    for (const question2 of questions) upsertQuestion(this.db, sourceId, question2);
  }
  async loadManifest(source, signal) {
    if (source.transport === "local-dir") {
      const location = path6.resolve(source.location);
      return assertManifest(json(await fs6.readFile(path6.join(location, "manifest.json")), "manifest.json"));
    }
    if (source.transport === "http-manifest") {
      return assertManifest(json(await this.fetchUrl(new URL("manifest.json", ensureSlash(source.location)), signal), "manifest.json"));
    }
    if (source.transport === "github-raw") {
      const base = `https://raw.githubusercontent.com/${source.location}/${encodeURIComponent(source.ref || "main")}/`;
      const url = new URL("manifest.json", base);
      const manifestBytes = await this.fetchUrl(this.mirror(source.mirror_url || this.mirrorBaseUrl, url), signal);
      return assertManifest(json(manifestBytes, "manifest.json"));
    }
    if (source.transport === "git") {
      const dir = await this.materializeGit(source, signal);
      return assertManifest(json(await fs6.readFile(path6.join(dir, "manifest.json")), "manifest.json"));
    }
    throw new Error(`Unsupported transport: ${source.transport}`);
  }
  async readFile(source, relative, signal) {
    assertSafeRelative(relative);
    if (source.transport === "local-dir") {
      return fs6.readFile(safeChild(source.location, relative));
    }
    if (source.transport === "http-manifest") {
      return this.fetchUrl(new URL(
        relative.split("/").map(encodeURIComponent).join("/"),
        ensureSlash(source.location)
      ), signal);
    }
    if (source.transport === "github-raw") {
      const base = `https://raw.githubusercontent.com/${source.location}/${encodeURIComponent(source.ref || "main")}/`;
      const target = new URL(relative.split("/").map(encodeURIComponent).join("/"), base);
      return this.fetchUrl(this.mirror(source.mirror_url || this.mirrorBaseUrl, target), signal);
    }
    if (source.transport === "git") {
      return fs6.readFile(safeChild(await this.materializeGit(source, signal), relative));
    }
    throw new Error(`Unsupported transport: ${source.transport}`);
  }
  async loadAssets(source, manifest, course, questions, signal) {
    const references = /* @__PURE__ */ new Map();
    for (const question2 of questions) {
      for (const figure of allFigures(question2)) {
        assertSafeRelative(figure.path);
        if (!figure.path.startsWith("assets/")) throw new Error(`Figure path must be under assets/: ${figure.path}`);
        references.set(figure.path, figure);
      }
    }
    return Promise.all([...references].map(async ([relative, figure]) => {
      let bytes;
      if (source.transport === "local-dir") {
        bytes = await fs6.readFile(safeChild(source.location, `${course.paths.meta.split("/").slice(0, -1).join("/")}/${relative}`));
      } else if (source.transport === "git") {
        const gitRoot = await this.materializeGit(source, signal, course.paths);
        bytes = await fs6.readFile(safeChild(gitRoot, `${course.paths.meta.split("/").slice(0, -1).join("/")}/${relative}`));
      } else if (manifest.asset_base_url) {
        const assetRoot = ensureSlash(manifest.asset_base_url);
        const assetUrl = new URL(`${encodeURIComponent(course.code)}/${relative.split("/").map(encodeURIComponent).join("/")}`, assetRoot);
        bytes = await this.fetchUrl(assetUrl, signal);
      } else {
        bytes = await this.readFile(
          source,
          `${course.paths.meta.split("/").slice(0, -1).join("/")}/${relative}`,
          signal
        );
      }
      if (figure.sha256 && hash(bytes) !== figure.sha256) {
        throw new Error(`SHA-256 mismatch for ${course.code}/${relative}`);
      }
      return { relative, bytes };
    }));
  }
  async materializeGit(source, signal, paths = {}) {
    if (path6.isAbsolute(source.location) || /^[A-Za-z]:[\\/]/.test(source.location)) {
      const target2 = path6.resolve(source.location);
      if (!await fs6.stat(path6.join(target2, ".git")).then(() => true, () => false)) {
        throw new Error(`Git source is not a repository: ${target2}`);
      }
      return target2;
    }
    if (!this.subprocess) throw new Error("Git source transport requires the DSH subprocess service");
    const target = path6.join(this.dataDir, "cache", ".git-sources", source.source_id);
    await fs6.mkdir(path6.dirname(target), { recursive: true });
    const ref = source.ref || "main";
    if (!/^[A-Za-z0-9][A-Za-z0-9._/-]{0,255}$/.test(ref) || ref.includes("..")) {
      throw new Error("Git ref must be a valid branch, tag, or commit identifier");
    }
    const git = await this.subprocess.resolveExecutable("git", void 0, signal);
    const exists = await fs6.stat(path6.join(target, ".git")).then(() => true, () => false);
    if (!exists) {
      await runProcess(this.subprocess, [
        git,
        "clone",
        "--filter=blob:none",
        "--sparse",
        "--no-checkout",
        "--depth=1",
        source.location,
        target
      ], { signal, timeoutMs: 12e4 });
    }
    await runProcess(
      this.subprocess,
      [git, "-C", target, "fetch", "--depth=1", "origin", ref],
      { signal, timeoutMs: 12e4 }
    );
    await runProcess(
      this.subprocess,
      [git, "-C", target, "checkout", "--force", "FETCH_HEAD"],
      { signal, timeoutMs: 3e4 }
    );
    const sparse = ["manifest.json"];
    if (paths.meta) sparse.push(paths.meta.split("/").slice(0, 2).join("/"));
    if (sparse.length > 1) {
      await runProcess(
        this.subprocess,
        [git, "-C", target, "sparse-checkout", "set", ...sparse],
        { signal, timeoutMs: 3e4 }
      );
    }
    return target;
  }
  mirror(prefix, url) {
    if (!prefix) return url;
    const base = prefix.endsWith("/") ? prefix : `${prefix}/`;
    return new URL(encodeURI(url.href), base);
  }
  async fetchUrl(url, signal) {
    let lastError;
    for (let attempt = 0; attempt < 3; attempt++) {
      if (signal?.aborted) throw signal.reason ?? new Error("Fetch was cancelled");
      try {
        const response = await fetch(url, { signal, redirect: "error" });
        if (response.ok) return Buffer.from(await response.arrayBuffer());
        if (response.status < 500) throw new Error(`Fetch failed (${response.status}) for ${url}`);
        lastError = new Error(`Fetch failed (${response.status}) for ${url}`);
      } catch (error) {
        if (signal?.aborted || error?.name === "AbortError") throw error;
        lastError = error;
      }
      if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, 250 * (attempt + 1)));
    }
    throw lastError ?? new Error(`Fetch failed for ${url}`);
  }
};
function ensureSlash(value) {
  const url = new URL(value);
  if (!["https:", "http:"].includes(url.protocol)) throw new Error("Source URL must use HTTP or HTTPS");
  if (url.pathname.endsWith("/manifest.json")) {
    url.pathname = url.pathname.slice(0, -"manifest.json".length);
  }
  if (!url.pathname.endsWith("/")) url.pathname += "/";
  return url;
}
function allFigures(question2) {
  return [
    ...question2.stem.figures,
    ...question2.answer.figures,
    ...question2.solution.figures,
    ...question2.options.flatMap((option) => option.figures ?? [])
  ];
}

// src/host/rpc.ts
import { Remote, RemoteError, TypertRemoteService } from "@deepseek-ai/dsh-typert-protocol";
var plainJson = (value) => value === void 0 ? void 0 : JSON.parse(JSON.stringify(value, (_key, item) => typeof item === "bigint" ? item.toString() : item));
var _call_dec, _a, _init;
var StudyRpcService = class extends (_a = TypertRemoteService, _call_dec = [Remote], _a) {
  constructor(ctx, dispatch) {
    super(ctx, "dshStudy");
    __runInitializers(_init, 5, this);
    __publicField(this, "dispatch");
    this.dispatch = dispatch;
  }
  async call(endpoint, payload, signal) {
    const peer = this.ctx.invocation?.peer;
    if (!peer?.principal) {
      throw new RemoteError("study/unauthorized", "An authenticated peer is required", {});
    }
    const result = await this.dispatch(endpoint, payload ?? {}, signal, peer);
    if (!result.ok) {
      throw new RemoteError(result.error.code, result.error.message, result.error.details ?? {});
    }
    return plainJson(result.data);
  }
};
_init = __decoratorStart(_a);
__decorateElement(_init, 1, "call", _call_dec, StudyRpcService);
__decoratorMetadata(_init, StudyRpcService);

// src/host/tools.js
import fs7 from "node:fs/promises";
import { constants as fsConstants } from "node:fs";
import path7 from "node:path";
var object = (properties = {}, required = []) => ({
  type: "object",
  properties,
  required,
  additionalProperties: false
});
var string = (description, extra = {}) => ({ type: "string", description, ...extra });
var number = (description, extra = {}) => ({ type: "number", description, ...extra });
var bool = (description, extra = {}) => ({ type: "boolean", description, ...extra });
var array = (items, extra = {}) => ({ type: "array", items, ...extra });
var question = {
  type: "object",
  description: "\u7B26\u5408 USTC-Question-Bank v1.0 Schema \u7684\u5355\u9898\u8BB0\u5F55",
  additionalProperties: true
};
var plainJson2 = (value) => value === void 0 ? void 0 : JSON.parse(JSON.stringify(value, (_key, item) => typeof item === "bigint" ? item.toString() : item));
var toolOutput = {
  schema: {
    type: "object",
    properties: {
      ok: { type: "boolean" },
      data: {},
      error: { type: "object", additionalProperties: true }
    },
    required: ["ok"],
    additionalProperties: true
  },
  render: (_args, value) => [{ type: "text", text: JSON.stringify(value) }]
};
function registerTools(ctx, services) {
  const definitions = [
    ["study_bank", "\u67E5\u770B\u6216\u7BA1\u7406\u9898\u5E93\u6E90\u3001\u8BFE\u7A0B\u77E5\u8BC6\u70B9\u6811\u3001\u5BFC\u51FA\u6A21\u677F\u4E0E\u672C\u673A LaTeX \u73AF\u5883\u3002\u9ED8\u8BA4 action=status \u4E00\u6B21\u8FD4\u56DE\u9898\u5E93\u6E90\u4E0E\u8BFE\u7A0B\u3001\u53EF\u7528\u6A21\u677F\u53CA LaTeX \u68C0\u6D4B\u72B6\u6001\u3002", object({
      action: {
        type: "string",
        enum: ["status", "taxonomy", "sync", "add_source", "install_latex"],
        description: "\u64CD\u4F5C\u7C7B\u578B\uFF1Astatus\uFF08\u9ED8\u8BA4\uFF0C\u67E5\u770B\u9898\u5E93/\u6A21\u677F/\u73AF\u5883\uFF09\u3001taxonomy\uFF08\u67E5\u77E5\u8BC6\u70B9\u6811\uFF09\u3001sync\uFF08\u4E0B\u8F7D\u6216\u66F4\u65B0\u8BFE\u7A0B\uFF09\u3001add_source\uFF08\u6DFB\u52A0\u9898\u5E93\u6E90\uFF09\u3001install_latex\uFF08\u5B89\u88C5\u8F7B\u91CF TinyTeX\uFF09"
      },
      source_id: string("\u9898\u5E93\u6E90\u6807\u8BC6\uFF08sync / add_source \u65F6\u4F7F\u7528\uFF09"),
      course_codes: array(string("\u8BFE\u7A0B\u4EE3\u7801\uFF08status/taxonomy \u53EF\u9009\u8FC7\u6EE4\uFF0Csync \u65F6\u5FC5\u586B\uFF09")),
      name: string("\u9898\u5E93\u6E90\u4E2D\u6587\u540D\u79F0\uFF08add_source\uFF09"),
      transport: { type: "string", enum: ["github-raw", "http-manifest", "local-dir", "git"] },
      location: string("GitHub \u4ED3\u5E93\uFF08owner/repo\uFF09\u3001\u7F51\u7EDC\u5730\u5740\u6216\u672C\u673A\u76EE\u5F55\u8DEF\u5F84\uFF08add_source\uFF09"),
      ref: string("Git \u5206\u652F\u3001\u6807\u7B7E\u6216\u63D0\u4EA4\u53F7\uFF08add_source\uFF09"),
      mirror_url: string("\u53EF\u9009\u4E0B\u8F7D\u955C\u50CF\u524D\u7F00\uFF08add_source\uFF09")
    })],
    ["study_search", "\u68C0\u7D22\u9898\u5E93\u9898\u76EE\u6216\u8BFB\u53D6\u5355\u9898\u5B8C\u6574\u8BE6\u60C5\u3002\u4F20\u5165 source_id + question_id \u65F6\u76F4\u63A5\u8FD4\u56DE\u5355\u9898\u5B8C\u6574\u6570\u636E\u4E0E\u914D\u56FE\uFF1B\u5426\u5219\u6309\u6761\u4EF6\u641C\u7D22\u9898\u5E93\u3002", object({
      source_id: string("\u5355\u9898\u67E5\u8BE2\u65F6\u7684\u9898\u5E93\u6E90\u6807\u8BC6\uFF08\u4E0E question_id \u540C\u65F6\u63D0\u4F9B\uFF09"),
      question_id: string("\u5355\u9898\u67E5\u8BE2\u65F6\u7684\u9898\u76EE ID\uFF08\u4E0E source_id \u540C\u65F6\u63D0\u4F9B\uFF09"),
      query: string("\u5173\u952E\u8BCD\uFF08\u652F\u6301\u4E2D\u6587\u5B50\u4E32\u3001LaTeX \u7247\u6BB5\u3001\u77E5\u8BC6\u70B9\u540D\u3001\u51FA\u5904\u5E74\u4EFD\uFF09"),
      source_ids: array(string("\u9898\u5E93\u6E90\u6807\u8BC6\u5217\u8868")),
      course_codes: array(string("\u8BFE\u7A0B\u4EE3\u7801\u5217\u8868")),
      kp_ids: array(string("\u77E5\u8BC6\u70B9 ID\uFF08\u81EA\u52A8\u5305\u542B\u4E0B\u7EA7\u77E5\u8BC6\u70B9\uFF09")),
      types: array({ type: "string", enum: ["single", "multi", "blank", "solve", "proof"] }),
      difficulty_min: number("\u6700\u4F4E\u96BE\u5EA6\uFF081\u20135\uFF09", { minimum: 1, maximum: 5 }),
      difficulty_max: number("\u6700\u9AD8\u96BE\u5EA6\uFF081\u20135\uFF09", { minimum: 1, maximum: 5 }),
      answer_origins: array({ type: "string", enum: ["official", "community", "ai"] }),
      source_kinds: array({ type: "string", enum: ["exam_paper", "book", "dataset", "notes"] }),
      year_from: number("\u8D77\u59CB\u5E74\u4EFD"),
      year_to: number("\u7ED3\u675F\u5E74\u4EFD"),
      exclude_quarantined: bool("\u662F\u5426\u6392\u9664\u9694\u79BB\u9898\uFF08\u9ED8\u8BA4 true\uFF09"),
      limit: number("\u8FD4\u56DE\u6761\u6570\u4E0A\u9650", { minimum: 1, maximum: 100 }),
      offset: number("\u5206\u9875\u504F\u79FB", { minimum: 0 })
    })],
    ["study_mistake", "\u7BA1\u7406\u4E2A\u4EBA\u9519\u9898\u672C\uFF1A\u67E5\u8BE2\u5217\u8868\uFF08list\uFF09\u3001\u6807\u8BB0\u9898\u5E93\u5DF2\u6709\u9898\uFF08mark\uFF09\u3001\u76F4\u63A5\u5F55\u5165\u65B0\u9519\u9898\uFF08add\uFF09\u3001\u590D\u4E60\u6253\u5361\uFF08review\uFF09\u6216\u5220\u9664\uFF08delete\uFF09\u3002", object({
      action: {
        type: "string",
        enum: ["list", "mark", "add", "review", "delete"],
        description: "\u64CD\u4F5C\u7C7B\u578B\uFF1Alist\uFF08\u9ED8\u8BA4\uFF09\u3001mark\uFF08\u6807\u8BB0\u9898\u5E93\u9898\uFF09\u3001add\uFF08\u76F4\u63A5\u5F55\u5165\u65B0\u9519\u9898\u5E76\u5199\u5165\u4E2A\u4EBA\u5E93\uFF09\u3001review\uFF08\u590D\u4E60\u6253\u5361\uFF09\u3001delete\uFF08\u5220\u9664\uFF09"
      },
      source_id: string("\u9898\u5E93\u6E90\u6807\u8BC6\uFF08list \u8FC7\u6EE4\u6216 mark \u5FC5\u586B\uFF09"),
      course_code: string("\u8BFE\u7A0B\u4EE3\u7801\uFF08list \u8FC7\u6EE4\uFF09"),
      question_id: string("\u9898\u76EE ID\uFF08mark \u5FC5\u586B\uFF09"),
      mistake_id: string("\u9519\u9898 ID\uFF08review / delete \u5FC5\u586B\uFF09"),
      status: { type: "string", enum: ["unmastered", "reviewing", "mastered"] },
      dueOnly: bool("list \u65F6\u4EC5\u8FD4\u56DE\u5DF2\u5230\u671F\u9700\u590D\u4E60\u7684\u9519\u9898"),
      question,
      error_tags: array(string("\u9519\u56E0\u6807\u7B7E\uFF0C\u5982\uFF1A\u6982\u5FF5\u3001\u8BA1\u7B97\u3001\u65B9\u6CD5\u3001\u8BC1\u660E\u3001\u5BA1\u9898\u3001\u7C97\u5FC3")),
      wrong_attempt_md: string("\u7528\u6237\u7684\u9519\u8BEF\u601D\u8DEF\u6216\u5361\u58F3\u70B9"),
      reflection_md: string("\u53CD\u601D\u603B\u7ED3\u4E0E\u6B63\u786E\u8981\u70B9"),
      rating: { type: "string", enum: ["again", "hard", "good", "easy"] },
      note_md: string("\u672C\u6B21\u590D\u4E60\u5907\u6CE8\uFF08review\uFF09")
    })],
    ["study_paper", "\u7EC4\u5377\u4E0E\u8BD5\u5377\u7BA1\u7406\uFF1A\u6309\u6761\u4EF6\u7EC4\u5377\uFF08assemble\uFF09\u3001\u6309\u9519\u9898\u5DE9\u56FA\u7EC4\u5377\uFF08assemble_mistakes\uFF09\u3001\u6309\u7CBE\u9009\u9898\u5217\u8868\u7EC4\u5377\uFF08assemble_custom\uFF09\u3001\u67E5\u770B/\u5217\u51FA\u8BD5\u5377\uFF08get/list\uFF09\u3001\u8C03\u6574\u5206\u503C\u987A\u5E8F\uFF08update_items\uFF09\u3001\u6279\u91CF\u5199\u70B9\u8BC4\uFF08update_comments\uFF09\u6216\u6DFB\u52A0 AI \u53D8\u5F0F\u9898\uFF08add_variant\uFF09\u3002", object({
      action: {
        type: "string",
        enum: ["assemble", "assemble_mistakes", "assemble_custom", "get", "list", "update_items", "update_comments", "add_variant"],
        description: "\u64CD\u4F5C\u7C7B\u578B\uFF0C\u9ED8\u8BA4 assemble"
      },
      paper_id: string("\u8BD5\u5377 ID\uFF08get / update_items / update_comments / add_variant \u5FC5\u586B\uFF09"),
      mode: { type: "string", enum: ["exam", "topic", "mistake"] },
      title: string("\u8BD5\u5377\u6807\u9898"),
      course_codes: array(string("\u8BFE\u7A0B\u4EE3\u7801")),
      source_ids: array(string("\u9898\u5E93\u6E90\u6807\u8BC6")),
      kp_ids: array(string("\u77E5\u8BC6\u70B9 ID \u5217\u8868")),
      mistake_ids: array(string("\u6307\u5B9A\u9519\u9898 ID \u5217\u8868\uFF08assemble_mistakes\uFF09")),
      count: number("\u76EE\u6807\u603B\u9898\u6570", { minimum: 1, maximum: 500 }),
      original_redo_ratio: number("\u539F\u9519\u9898\u91CD\u505A\u5360\u6BD4\uFF080\u20131\uFF0Cassemble_mistakes\uFF09", { minimum: 0, maximum: 1 }),
      include_similar: bool("\u662F\u5426\u8865\u5145\u540C\u77E5\u8BC6\u70B9\u7C7B\u4F3C\u9898\uFF08assemble_mistakes\uFF09"),
      types: array({ type: "string", enum: ["single", "multi", "blank", "solve", "proof"] }),
      difficulty_min: number("\u6700\u4F4E\u96BE\u5EA6", { minimum: 1, maximum: 5 }),
      difficulty_max: number("\u6700\u9AD8\u96BE\u5EA6", { minimum: 1, maximum: 5 }),
      source_kinds: array({ type: "string", enum: ["exam_paper", "book", "dataset", "notes"] }),
      exam_kinds: array({ type: "string", enum: ["midterm", "final", "makeup", "quiz"] }),
      year_from: number("\u8D77\u59CB\u5E74\u4EFD"),
      year_to: number("\u7ED3\u675F\u5E74\u4EFD"),
      answer_origins: array({ type: "string", enum: ["official", "community", "ai"] }),
      exclude_batches: array(string("\u9700\u6392\u9664\u7684\u6279\u6B21 ID")),
      exclude_quarantined: bool("\u662F\u5426\u6392\u9664\u9694\u79BB\u9898"),
      score: number("\u9ED8\u8BA4\u6BCF\u9898\u5206\u503C", { minimum: 0.5 }),
      seed: number("\u53EF\u590D\u73B0\u968F\u673A\u79CD\u5B50"),
      sections: array(object({
        title: string("\u5927\u9898\u7EAF\u540D\u79F0\uFF08\u5982\u300C\u586B\u7A7A\u9898\u300D\u300C\u8BA1\u7B97\u9898\u300D\uFF1B\u4E0D\u8981\u5E26\u300C\u4E00\u3001\u300D\u7F16\u53F7\u6216\u300C\u5171 X \u5206\u300D\u8BF4\u660E\uFF0C\u6A21\u677F\u4F1A\u81EA\u52A8\u751F\u6210\uFF09"),
        count: number("\u8BE5\u5927\u9898\u9898\u6570", { minimum: 0, maximum: 200 }),
        score: number("\u6BCF\u5C0F\u9898\u5206\u503C", { minimum: 0.5 })
      }, ["title", "count", "score"])),
      items: array(object({
        source_id: string("\u9898\u5E93\u6E90\u6807\u8BC6\uFF08assemble_custom\uFF09"),
        question_id: string("\u9898\u76EE ID\uFF08assemble_custom\uFF09"),
        seq: number("\u539F\u9898\u5E8F\u53F7\uFF08update_items\uFF09"),
        score: number("\u5206\u503C", { minimum: 0, maximum: 1e3 }),
        section_title: string("\u6240\u5C5E\u5927\u9898\u7EAF\u540D\u79F0\uFF08assemble_custom\uFF09"),
        comment_md: string("\u9488\u5BF9\u6027\u5B66\u4E60\u70B9\u8BC4\uFF08assemble_custom\uFF09")
      })),
      comments: array(object({
        seq: number("\u9898\u5E8F\u53F7\uFF08\u4ECE 1 \u5F00\u59CB\uFF09"),
        comment_md: string("\u70B9\u8BC4\u5185\u5BB9\uFF08\u652F\u6301\u884C\u5185 LaTeX\uFF09")
      }, ["seq", "comment_md"])),
      question,
      section_title: string("AI \u53D8\u5F0F\u9898\u5927\u9898\u540D\u79F0\uFF08add_variant\uFF09")
    })],
    ["study_export", "\u5C06\u5DF2\u4FDD\u5B58\u8BD5\u5377\u5BFC\u51FA\u4E3A PDF\uFF08ustc-exam / gaokao\uFF09\u6216\u8BB2\u8BC4 PPTX\uFF08review-classic\uFF09\uFF0C\u81EA\u52A8\u4FDD\u5B58\u5230\u5F53\u524D\u5DE5\u4F5C\u533A\u5E76\u6302\u8F7D\u53EF\u70B9\u51FB\u6587\u4EF6\u5361\u7247\u3002", object({
      paper_id: string("\u8BD5\u5377 ID"),
      format: { type: "string", enum: ["pdf", "ppt"] },
      template_id: string("\u6A21\u677F ID\uFF08PDF \u9ED8\u8BA4 ustc-exam\uFF0C\u53EF\u9009 gaokao\uFF1BPPT \u9ED8\u8BA4 review-classic\uFF09"),
      mode: { type: "string", enum: ["inline-solution", "split"] },
      options: object({
        schoolTerm: string("\u5377\u5934\u5B66\u6821\u4E0E\u5B66\u671F"),
        courseTitle: string("\u5377\u5934\u8BFE\u7A0B\u4E0E\u8BD5\u5377\u540D\u79F0"),
        examDate: string("\u8003\u8BD5\u65F6\u95F4"),
        examForm: string("\u8003\u8BD5\u5F62\u5F0F\uFF08\u5982\u95ED\u5377/\u5F00\u5377\uFF09"),
        footerTerm: string("\u9875\u811A\u5B66\u671F"),
        showBindingLine: bool("\u5947\u6570\u9875\u662F\u5426\u7ED8\u5236\u88C5\u8BA2\u7EBF"),
        writeSpace: { type: "string", enum: ["compact", "standard", "spacious"] },
        splitLayout: { type: "string", enum: ["two-files", "combined"] },
        rasterizeText: bool("PPTX \u662F\u5426\u5C06\u6B63\u6587\u6587\u672C\u5168\u90E8\u8F6C\u4E3A\u56FE\u7247\uFF08\u9ED8\u8BA4 false\uFF0C\u4FDD\u7559\u53EF\u7F16\u8F91\u6587\u672C\u5C42\uFF09")
      })
    }, ["paper_id", "format"])],
    ["study_feedback", "\u8BB0\u5F55\u9898\u76EE\u7EA0\u9519\u53CD\u9988\uFF08\u9898\u5E72\u3001\u7B54\u6848\u89E3\u6790\u3001\u6765\u6E90\u5E74\u4EFD\u3001\u914D\u56FE\u3001\u516C\u5F0F\u6216\u77E5\u8BC6\u70B9\u5F52\u7C7B\u95EE\u9898\uFF09\uFF0C\u5E76\u751F\u6210\u76F4\u8FBE\u9898\u5E93\u4ED3\u5E93\u7684\u9884\u586B Issue \u94FE\u63A5\u6216\u76F4\u63A8\u63D0\u4EA4\u3002", object({
      source_id: string("\u9898\u5E93\u6E90\u6807\u8BC6"),
      question_id: string("\u9898\u76EE ID"),
      categories: array(string("\u95EE\u9898\u7C7B\u578B\uFF0C\u5982\uFF1A\u9898\u5E72\u9519\u8BEF\u3001\u7B54\u6848\u6216\u89E3\u6790\u9519\u8BEF\u3001\u6765\u6E90/\u5E74\u4EFD\u9519\u8BEF\u3001\u56FE\u7247\u4E0D\u6E05\u6670\u3001\u56FE\u7247\u88AB\u622A\u65AD\u3001\u516C\u5F0F\u6392\u7248\u5F02\u5E38\u3001\u77E5\u8BC6\u70B9\u5F52\u7C7B\u9519\u8BEF\u3001\u5176\u4ED6\u95EE\u9898"), { minItems: 1 }),
      detail: string("\u8865\u5145\u8BF4\u660E\uFF08\u9009\u586B\uFF09")
    }, ["source_id", "question_id", "categories"])]
  ];
  const pendingDeliveries = /* @__PURE__ */ new WeakMap();
  for (const [name2, description, parameters] of definitions) {
    ctx.effect(() => ctx.tools.register({
      name: name2,
      description,
      parameters,
      output: toolOutput,
      async execute(args, exec = {}) {
        try {
          return plainJson2(await execute(name2, args ?? {}, exec, services, ctx, pendingDeliveries));
        } catch (error) {
          return plainJson2({ ok: false, error: serializeError(error, name2) });
        }
      }
    }));
  }
  if (typeof ctx.on === "function") {
    ctx.on("tools/result", (exec, result) => {
      const delivery = pendingDeliveries.get(exec);
      pendingDeliveries.delete(exec);
      if (!delivery || result?.isError || exec?.signal?.aborted) return;
      try {
        delivery.session.append("deliverables/presented", {
          turn: delivery.turn,
          callId: exec.callId,
          files: delivery.files
        });
      } catch {
      }
    });
  }
}
async function execute(name2, args, exec, services, ctx, pendingDeliveries) {
  const { sources, mistakes, papers, render, db, config } = services;
  const signal = exec.signal;
  switch (name2) {
    case "study_bank": {
      const action = args.action || "status";
      if (action === "status") {
        const [templates, latexEnv] = await Promise.all([
          render.templates(),
          services.latexEnv.detect(config.xelatexBin, signal)
        ]);
        const data = {
          sources: sources.list(),
          templates,
          latex_env: latexEnv
        };
        if (args.course_codes?.length) {
          data.taxonomy = papers.taxonomyList(args.course_codes);
        }
        return { ok: true, data };
      }
      if (action === "taxonomy") {
        return { ok: true, data: papers.taxonomyList(args.course_codes ?? []) };
      }
      if (action === "sync") {
        if (!args.source_id || !args.course_codes?.length) {
          throw new Error("sync \u9700\u8981\u63D0\u4F9B source_id \u548C\u81F3\u5C11\u4E00\u4E2A course_codes");
        }
        return { ok: true, data: await sources.sync(args.source_id, args.course_codes, signal) };
      }
      if (action === "add_source") {
        if (!args.transport || !args.location) {
          throw new Error("add_source \u9700\u8981\u63D0\u4F9B transport \u548C location");
        }
        return { ok: true, data: await sources.add(args, signal) };
      }
      if (action === "install_latex") {
        services.latexEnv.install({ mirrorBaseUrl: config.mirrorBaseUrl }).catch(() => {
        });
        return { ok: true, data: await services.latexEnv.detect(config.xelatexBin, signal) };
      }
      throw new Error(`\u672A\u77E5 study_bank \u64CD\u4F5C\uFF1A${action}`);
    }
    case "study_search": {
      if (args.source_id && args.question_id) {
        return { ok: true, data: questionDetails(db, config, args) };
      }
      return { ok: true, data: searchQuestions(db, papers, args) };
    }
    case "study_mistake": {
      const action = args.action || "list";
      if (action === "list") {
        return { ok: true, data: mistakes.list(args) };
      }
      if (action === "mark") {
        if (!args.source_id || !args.question_id) {
          throw new Error("mark \u9700\u8981\u63D0\u4F9B source_id \u548C question_id");
        }
        return { ok: true, data: mistakes.mark(args) };
      }
      if (action === "add") {
        if (!args.question) throw new Error("add \u9700\u8981\u63D0\u4F9B question \u5BF9\u8C61");
        const draft = mistakes.draft(args);
        const committed = await mistakes.commit(draft.draft_id, signal);
        return { ok: true, data: committed };
      }
      if (action === "review") {
        if (!args.mistake_id || !args.rating) {
          throw new Error("review \u9700\u8981\u63D0\u4F9B mistake_id \u548C rating");
        }
        return { ok: true, data: mistakes.review(args) };
      }
      if (action === "delete") {
        if (!args.mistake_id) throw new Error("delete \u9700\u8981\u63D0\u4F9B mistake_id");
        return { ok: true, data: { deleted: mistakes.delete(args.mistake_id) } };
      }
      throw new Error(`\u672A\u77E5 study_mistake \u64CD\u4F5C\uFF1A${action}`);
    }
    case "study_paper": {
      const action = args.action || "assemble";
      if (action === "assemble") {
        return { ok: true, data: papers.assemble(args) };
      }
      if (action === "assemble_mistakes") {
        return { ok: true, data: mistakes.assembleMistakes(args) };
      }
      if (action === "assemble_custom") {
        return { ok: true, data: papers.assembleFromKeys(args) };
      }
      if (action === "get") {
        if (!args.paper_id) throw new Error("get \u9700\u8981\u63D0\u4F9B paper_id");
        return { ok: true, data: papers.get(args.paper_id) };
      }
      if (action === "list") {
        return { ok: true, data: papers.list() };
      }
      if (action === "update_items") {
        if (!args.paper_id || !args.items?.length) throw new Error("update_items \u9700\u8981\u63D0\u4F9B paper_id \u548C items");
        return { ok: true, data: papers.updateItems(args.paper_id, args.items) };
      }
      if (action === "update_comments") {
        if (!args.paper_id || !args.comments?.length) throw new Error("update_comments \u9700\u8981\u63D0\u4F9B paper_id \u548C comments");
        return { ok: true, data: papers.updateComments(args.paper_id, args.comments) };
      }
      if (action === "add_variant") {
        if (!args.paper_id || !args.question) throw new Error("add_variant \u9700\u8981\u63D0\u4F9B paper_id \u548C question");
        return { ok: true, data: papers.addVariant(args) };
      }
      throw new Error(`\u672A\u77E5 study_paper \u64CD\u4F5C\uFF1A${action}`);
    }
    case "study_export": {
      const rendered = await render.render({
        ...args,
        template_id: args.template_id || (args.format === "ppt" ? config.defaultPptTemplate : config.defaultPdfTemplate),
        mode: args.mode || config.defaultPdfMode
      }, signal);
      const paper = papers.get(rendered.paper_id);
      const paperTitle = paper?.title || "\u7EC3\u4E60\u5377";
      const session = exec?.agent?.session;
      const workingDirectory = exec?.agent?.ctx?.get?.("workingDirectory") ?? ctx?.get?.("workingDirectory");
      const workspaceCwd = session?.header?.cwd || (workingDirectory && exec?.agent ? await workingDirectory.ensure(exec.agent, signal).catch(() => "") : "");
      const deliveredFiles = await materializeDeliverables({
        rendered,
        paperTitle,
        dataDir: config.dataDir,
        workspaceCwd,
        agentCtx: exec?.agent?.ctx,
        signal
      });
      let presentedNatively = false;
      if (session && typeof session.append === "function" && deliveredFiles.length && pendingDeliveries) {
        const agents = ctx?.get?.("agents") ?? exec?.agent?.ctx?.get?.("agents");
        const boundary = agents?.turnBoundaryOf?.(session);
        if (boundary && boundary.openTurnStartSeq !== null) {
          pendingDeliveries.set(exec, {
            session,
            turn: boundary.lastTurn,
            files: deliveredFiles.map((f) => ({ path: f.presentPath, description: f.description }))
          });
          presentedNatively = true;
        }
      }
      return {
        ok: true,
        data: {
          export_id: rendered.export_id,
          paper_id: rendered.paper_id,
          paper_title: paperTitle,
          question_count: paper?.items?.length ?? void 0,
          total_score: paper?.items?.reduce((sum, item) => sum + Number(item.score || 0), 0) ?? void 0,
          format: rendered.format,
          template_id: rendered.template_id,
          export_mode: rendered.export_mode,
          status: rendered.status,
          degraded_reason: rendered.degraded_reason ?? null,
          error_excerpt: rendered.error_excerpt ?? null,
          output_dir: rendered.output_dir_abs ?? rendered.output_dir,
          tex_paths: rendered.tex_paths ?? [],
          log_paths: rendered.log_paths ?? [],
          delivered_files: deliveredFiles.map((f) => ({
            file_name: f.fileName,
            path: f.presentPath,
            relative_path: f.relativePath,
            description: f.description
          })),
          presented_natively: presentedNatively,
          delivery_note: rendered.status === "ok" ? presentedNatively ? "\u6210\u54C1\u6587\u4EF6\u5DF2\u4FDD\u5B58\u5230\u5F53\u524D\u5DE5\u4F5C\u533A\u5E76\u81EA\u52A8\u6302\u8F7D\u4E3A\u539F\u751F\u53EF\u70B9\u51FB\u6587\u4EF6\u5361\u7247\u3002\u8BF7\u7B80\u660E\u6C47\u62A5\u8BD5\u5377\u6807\u9898\u3001\u9898\u91CF\u3001\u603B\u5206\u4E0E\u5DF2\u4EA4\u4ED8\u6587\u4EF6\u540D\uFF08\u52FF\u8F93\u51FA /api/dsh-study/... \u76F8\u5BF9\u94FE\u63A5\uFF09\uFF1B\u9664\u975E\u7528\u6237\u8981\u6C42\u8D28\u68C0\u6216\u9884\u89C8\uFF0C\u5426\u5219\u53EF\u76F4\u63A5\u7ED3\u675F\u672C\u8F6E\u3002" : "\u6210\u54C1\u6587\u4EF6\u5DF2\u4FDD\u5B58\u5230 delivered_files \u8DEF\u5F84\u3002\u82E5\u73AF\u5883\u63D0\u4F9B present \u5DE5\u5177\uFF0C\u53EF\u8C03\u7528\u4E00\u6B21 present \u4EA4\u4ED8\u53EF\u70B9\u51FB\u6587\u4EF6\u5361\u7247\uFF08\u52FF\u8F93\u51FA /api/dsh-study/... \u76F8\u5BF9\u94FE\u63A5\uFF09\u3002" : `\u672C\u6B21\u5BFC\u51FA\u5DF2\u964D\u7EA7\u4E3A\u53EF\u6253\u5370\u7F51\u9875\u7248\uFF1A${rendered.degraded_reason || "\u7F16\u8BD1\u672A\u901A\u8FC7"}\u3002\u53EF\u67E5\u770B log_paths \u5B9A\u4F4D\u8BE6\u60C5\u6216\u8C03\u7528 study_bank(action="install_latex") \u5B89\u88C5\u8F7B\u91CF TinyTeX\u3002`
        }
      };
    }
    case "study_feedback":
      return { ok: true, data: await services.feedback.submit(args, signal) };
    default:
      throw new Error(`\u672A\u77E5\u5DE5\u5177\uFF1A${name2}`);
  }
}
function sanitizeFileBaseName(name2, fallback = "\u7EC3\u4E60\u5377") {
  const cleaned = String(name2 ?? "").replace(/[<>:"/\\|?*\x00-\x1F]/g, "").replace(/\s+/g, " ").trim().slice(0, 72);
  return cleaned || fallback;
}
async function copyFileNonDestructive(srcPath, destDir, baseName, ext) {
  await fs7.mkdir(destDir, { recursive: true });
  for (let index = 1; index <= 99; index++) {
    const fileName = index === 1 ? `${baseName}${ext}` : `${baseName}-${index}${ext}`;
    const destPath2 = path7.join(destDir, fileName);
    try {
      await fs7.copyFile(srcPath, destPath2, fsConstants.COPYFILE_EXCL);
      return { destPath: destPath2, fileName };
    } catch (error) {
      if (error?.code === "EEXIST") continue;
      throw error;
    }
  }
  const fallbackName = `${baseName}-${Date.now()}${ext}`;
  const destPath = path7.join(destDir, fallbackName);
  await fs7.copyFile(srcPath, destPath);
  return { destPath, fileName: fallbackName };
}
async function materializeDeliverables({ rendered, paperTitle, dataDir, workspaceCwd, agentCtx, signal }) {
  const arts = rendered.artifacts ?? {};
  const base = sanitizeFileBaseName(paperTitle, rendered.format === "ppt" ? "\u8BB2\u8BC4\u8BFE\u4EF6" : "\u7EC3\u4E60\u5377");
  const candidates = [];
  if (rendered.format === "ppt" && arts.pptx) {
    candidates.push({ rel: arts.pptx, baseName: `${base}\uFF08\u8BB2\u8BC4\u8BFE\u4EF6\uFF09`, ext: ".pptx", description: "\u8BB2\u8BC4 PPT \u8BFE\u4EF6" });
  } else if (arts.inlinePdf) {
    candidates.push({ rel: arts.inlinePdf, baseName: base, ext: ".pdf", description: "PDF \u8BD5\u5377\uFF08\u542B\u89E3\u6790\uFF09" });
  } else if (arts.questionPdf || arts.answerPdf) {
    if (arts.questionPdf) {
      candidates.push({ rel: arts.questionPdf, baseName: `${base}\uFF08\u539F\u9898\u5377\uFF09`, ext: ".pdf", description: "PDF \u539F\u9898\u5377" });
    }
    if (arts.answerPdf) {
      candidates.push({ rel: arts.answerPdf, baseName: `${base}\uFF08\u7B54\u6848\u4E0E\u89E3\u6790\uFF09`, ext: ".pdf", description: "PDF \u7B54\u6848\u4E0E\u89E3\u6790\u5377" });
    }
  } else if (arts.html) {
    candidates.push({ rel: arts.html, baseName: `${base}\uFF08\u53EF\u6253\u5370\u7F51\u9875\u7248\uFF09`, ext: ".html", description: "\u53EF\u6253\u5370\u8BD5\u5377\u7F51\u9875\u7248" });
  }
  const dshFs = agentCtx?.get?.("fs");
  const out = [];
  for (const item of candidates) {
    const srcAbs = path7.join(dataDir, ...item.rel.split("/"));
    try {
      const stat = await fs7.stat(srcAbs);
      if (!stat.isFile() || stat.size <= 0) continue;
    } catch {
      continue;
    }
    let finalAbs = srcAbs;
    let fileName = `${item.baseName}${item.ext}`;
    let relativePath = null;
    if (workspaceCwd) {
      try {
        const copied = await copyFileNonDestructive(srcAbs, workspaceCwd, item.baseName, item.ext);
        finalAbs = copied.destPath;
        fileName = copied.fileName;
        relativePath = copied.fileName;
      } catch {
      }
    }
    let presentPath = finalAbs;
    if (dshFs && workspaceCwd && relativePath) {
      try {
        const target = await dshFs.resolve(relativePath, { cwd: workspaceCwd, signal });
        presentPath = dshFs.processPath(target);
      } catch {
      }
    }
    out.push({ fileName, presentPath, relativePath, description: item.description });
  }
  return out;
}
function browseQuestions(db, papers, args = {}) {
  const where = [];
  const params = [];
  const addIn = (column, values) => {
    if (!values?.length) return;
    where.push(`${column} IN (${values.map(() => "?").join(",")})`);
    params.push(...values);
  };
  addIn("q.source_id", args.source_ids);
  addIn("q.course_code", args.course_codes);
  addIn("q.type", args.types);
  addIn("q.answer_origin", args.answer_origins);
  addIn("q.source_kind", args.source_kinds);
  if (args.exclude_quarantined !== false) where.push("q.quarantined=0");
  if (Number.isInteger(args.difficulty_min)) {
    where.push("q.difficulty>=?");
    params.push(args.difficulty_min);
  }
  if (Number.isInteger(args.difficulty_max)) {
    where.push("q.difficulty<=?");
    params.push(args.difficulty_max);
  }
  if (Number.isInteger(args.year_from)) {
    where.push("q.source_year>=?");
    params.push(args.year_from);
  }
  if (Number.isInteger(args.year_to)) {
    where.push("q.source_year<=?");
    params.push(args.year_to);
  }
  const kps = papers.expandTaxonomy(args.course_codes ?? [], args.kp_ids ?? []);
  if (kps.length) {
    where.push(`EXISTS (SELECT 1 FROM question_kp kp WHERE kp.source_id=q.source_id
      AND kp.question_id=q.id AND kp.kp_id IN (${kps.map(() => "?").join(",")}))`);
    params.push(...kps);
  }
  const query = String(args.query ?? "").trim();
  const limit = Math.max(1, Math.min(100, Math.trunc(args.limit ?? 30)));
  const offset = Math.max(0, Math.trunc(args.offset ?? 0));
  let ftsJoin = "";
  let extraWhere = [];
  let extraParams = [];
  if (query) {
    const terms = query.split(/\s+/).filter(Boolean);
    const pureAscii = terms.every((t) => /^[A-Za-z0-9]+$/.test(t));
    let ftsMatched = false;
    if (pureAscii) {
      const ftsWhere = [...where, "questions_fts MATCH ?"];
      const ftsMatch = terms.map((t) => `"${t.replaceAll('"', '""')}"`).join(" AND ");
      const hit = db.prepare(`
        SELECT 1 FROM questions q
        JOIN questions_fts ON questions_fts.source_id=q.source_id AND questions_fts.id=q.id
        WHERE ${ftsWhere.join(" AND ")} LIMIT 1
      `).get(...params, ftsMatch);
      if (hit) {
        ftsJoin = "JOIN questions_fts ON questions_fts.source_id=q.source_id AND questions_fts.id=q.id";
        extraWhere = ["questions_fts MATCH ?"];
        extraParams = [ftsMatch];
        ftsMatched = true;
      }
    }
    if (!ftsMatched) {
      for (const term of terms) {
        const escaped = term.replace(/[\\%_]/g, "\\$&");
        const pattern = `%${escaped}%`;
        extraWhere.push(`(
          q.stem_md LIKE ? ESCAPE '\\'
          OR q.answer_md LIKE ? ESCAPE '\\'
          OR q.solution_md LIKE ? ESCAPE '\\'
          OR q.source_ref LIKE ? ESCAPE '\\'
          OR q.id LIKE ? ESCAPE '\\'
          OR q.course_code LIKE ? ESCAPE '\\'
          OR EXISTS (
            SELECT 1 FROM question_kp kp
            JOIN taxonomy t ON t.source_id=kp.source_id AND t.course_code=kp.course_code AND t.kp_id=kp.kp_id
            WHERE kp.source_id=q.source_id AND kp.question_id=q.id AND t.name LIKE ? ESCAPE '\\'
          )
        )`);
        extraParams.push(pattern, pattern, pattern, pattern, pattern, pattern, pattern);
      }
    }
  }
  const baseWhere = [...where, ...extraWhere];
  const baseParams = [...params, ...extraParams];
  const baseWhereSql = baseWhere.length ? `WHERE ${baseWhere.join(" AND ")}` : "";
  const counts = db.prepare(`
    SELECT COUNT(*) AS all_total,
           COALESCE(SUM(CASE WHEN qp.status='done' THEN 1 ELSE 0 END), 0) AS practiced_total
    FROM questions q ${ftsJoin}
    LEFT JOIN question_progress qp ON qp.source_id=q.source_id AND qp.question_id=q.id
    ${baseWhereSql}
  `).get(...baseParams);
  const allTotal = Number(counts?.all_total ?? 0);
  const practicedTotal = Number(counts?.practiced_total ?? 0);
  const practiceFilter = args.practice_status;
  const filteredWhere = [...baseWhere];
  if (practiceFilter === "unpracticed") {
    filteredWhere.push("(qp.status IS NULL OR qp.status != 'done')");
  } else if (practiceFilter === "practiced") {
    filteredWhere.push("qp.status = 'done'");
  }
  const finalWhereSql = filteredWhere.length ? `WHERE ${filteredWhere.join(" AND ")}` : "";
  const total = practiceFilter === "unpracticed" ? Math.max(0, allTotal - practicedTotal) : practiceFilter === "practiced" ? practicedTotal : allTotal;
  const rows = db.prepare(`
    SELECT q.source_id,q.id,q.raw_json,q.course_code,q.type,q.difficulty,q.answer_origin,
      q.source_kind,q.source_year,q.source_ref,q.quarantined,
      qp.status AS progress_status, qp.practice_count, qp.last_answer, qp.last_correct, qp.last_practiced_at
    FROM questions q ${ftsJoin}
    LEFT JOIN question_progress qp ON qp.source_id=q.source_id AND qp.question_id=q.id
    ${finalWhereSql}
    ORDER BY q.course_code,q.id LIMIT ? OFFSET ?
  `).all(...baseParams, limit, offset);
  const items = rows.map((row) => ({
    ...row,
    practiced: row.progress_status === "done",
    practice_count: Number(row.practice_count ?? 0),
    last_answer: row.last_answer ?? "",
    last_correct: row.last_correct === null || row.last_correct === void 0 ? null : Number(row.last_correct),
    last_practiced_at: row.last_practiced_at ?? null,
    progress_status: void 0,
    question: JSON.parse(row.raw_json),
    raw_json: void 0
  }));
  return {
    items,
    total,
    all_total: allTotal,
    practiced_total: practicedTotal,
    limit,
    offset
  };
}
function searchQuestions(db, papers, args) {
  return browseQuestions(db, papers, args).items;
}
function questionDetails(db, config, args) {
  const row = db.prepare("SELECT raw_json,course_code FROM questions WHERE source_id=? AND id=?").get(args.source_id, args.question_id);
  if (!row) return null;
  const question2 = JSON.parse(row.raw_json);
  const scope = args.source_id === "local-personal" ? "personal" : "cache";
  const figures = [
    ...question2.stem.figures,
    ...question2.answer.figures,
    ...question2.solution.figures,
    ...question2.options.flatMap((option) => option.figures ?? [])
  ];
  const figure_urls = figures.map((figure) => {
    assertSafeRelative(figure.path);
    return {
      id: figure.id,
      path: figure.path,
      url: `/api/dsh-study/file?path=${encodeURIComponent(`${scope}/${args.source_id}/${row.course_code}/${figure.path}`)}`
    };
  });
  return { question: question2, figure_urls };
}

// src/host/index.js
var name = "dsh-study";
var inject = [
  "tools",
  "connection",
  "typertGateway",
  "subprocess"
];
var Config = Schema.object({
  dataDir: Schema.string().default("").volatile(),
  defaultSourceId: Schema.string().default("ustc-official").volatile(),
  mirrorBaseUrl: Schema.string().default("").volatile(),
  xelatexBin: Schema.string().default("xelatex").volatile(),
  defaultPdfTemplate: Schema.string().default("ustc-exam").volatile(),
  defaultPdfMode: Schema.string().default("inline-solution").volatile(),
  defaultPptTemplate: Schema.string().default("review-classic").volatile(),
  allowAiVariants: Schema.boolean().default(false).volatile(),
  excludeQuarantined: Schema.boolean().default(true).volatile()
});
function configValue(value, fallback) {
  if (value && typeof value.get === "function") return value.get() ?? fallback;
  return value ?? fallback;
}
function normalizeConfig(input = {}) {
  const dshHome = process.env.DSH_HOME || path8.join(homedir(), ".dsh");
  const dataDir = configValue(input.dataDir, "");
  return {
    dataDir: dataDir ? path8.resolve(dataDir) : path8.join(dshHome, "dsh-study"),
    defaultSourceId: configValue(input.defaultSourceId, "ustc-official"),
    mirrorBaseUrl: configValue(input.mirrorBaseUrl, ""),
    xelatexBin: configValue(input.xelatexBin, "xelatex"),
    defaultPdfTemplate: configValue(input.defaultPdfTemplate, "ustc-exam"),
    defaultPdfMode: configValue(input.defaultPdfMode, "inline-solution"),
    defaultPptTemplate: configValue(input.defaultPptTemplate, "review-classic"),
    allowAiVariants: configValue(input.allowAiVariants, false),
    excludeQuarantined: configValue(input.excludeQuarantined, true)
  };
}
async function apply(ctx, input = {}) {
  const config = normalizeConfig(input);
  await fs8.mkdir(config.dataDir, { recursive: true });
  const db = createDatabase(config.dataDir);
  const sources = new SourceService({
    db,
    dataDir: config.dataDir,
    mirrorBaseUrl: config.mirrorBaseUrl,
    subprocess: ctx.subprocess
  });
  const mistakes = new MistakeService({ db, dataDir: config.dataDir });
  const progress = new ProgressService({ db });
  const feedback = new FeedbackService({ db });
  const papers = new PaperService({
    db,
    allowAiVariants: config.allowAiVariants,
    excludeQuarantined: config.excludeQuarantined
  });
  const base = fileURLToPath(new URL("../../", import.meta.url));
  const latexEnv = new LatexEnvService({
    dataDir: config.dataDir,
    subprocess: ctx.subprocess,
    xelatexBin: config.xelatexBin,
    mirrorBaseUrl: config.mirrorBaseUrl
  });
  const render = new RenderService({
    db,
    dataDir: config.dataDir,
    xelatexBin: config.xelatexBin,
    subprocess: ctx.subprocess,
    bundleRoot: base,
    latexEnv
  });
  await sources.initialize();
  const services = { db, sources, mistakes, progress, feedback, papers, render, latexEnv, config };
  ctx.effect(() => () => db.close());
  registerTools(ctx, services);
  const skillPath = path8.join(base, "skills", "dsh-study", "SKILL.md");
  const skill = await fs8.readFile(skillPath, "utf8");
  const body = skill.replace(/^---[\s\S]+?---\s*/, "");
  ctx.inject(["systemPrompt"], (scope) => {
    if (typeof scope.systemPrompt?.section === "function") {
      scope.effect(() => scope.systemPrompt.section({
        name: "dsh-study",
        order: 9200,
        interpolate: false,
        text: () => body
      }));
    }
  });
  ctx.inject(["connection"], (scope) => scope.connection.fetch.register({
    path: "/api/dsh-study/katex",
    methods: ["GET", "HEAD"],
    requestBody: "buffered",
    async fetch(request) {
      const reqUrl = new URL(request.url);
      const fileParam = reqUrl.searchParams.get("file") ?? "";
      const filePath = await resolveKatexFile(base, fileParam);
      if (!filePath) return new Response("Not found", { status: 404 });
      try {
        const stat = await fs8.stat(filePath);
        if (!stat.isFile()) return new Response("Not found", { status: 404 });
        let content = await fs8.readFile(filePath);
        if (path8.basename(filePath).endsWith(".css")) {
          const rewritten = content.toString("utf8").replace(/url\(fonts\//g, "url(/api/dsh-study/katex?file=fonts/");
          content = Buffer.from(rewritten, "utf8");
        }
        return new Response(request.method === "HEAD" ? null : content, {
          headers: {
            "content-type": mimeType(filePath),
            "content-length": String(content.length),
            "cache-control": "public, max-age=86400",
            "x-content-type-options": "nosniff"
          }
        });
      } catch {
        return new Response("Not found", { status: 404 });
      }
    }
  }));
  ctx.inject(["connection"], (scope) => scope.connection.fetch.register({
    path: "/api/dsh-study/file",
    methods: ["GET", "HEAD"],
    requestBody: "buffered",
    async fetch(request) {
      const reqUrl = new URL(request.url);
      const pathParam = reqUrl.searchParams.get("path") ?? "";
      const filePath = await resolvePreviewFile(config.dataDir, pathParam);
      if (!filePath) return new Response("Not found", { status: 404 });
      try {
        const stat = await fs8.stat(filePath);
        if (!stat.isFile()) return new Response("Not found", { status: 404 });
        const content = await fs8.readFile(filePath);
        const ext = path8.extname(filePath).toLowerCase();
        const isDownload = reqUrl.searchParams.get("download") === "1";
        const fileName = path8.basename(filePath);
        const headers = {
          "content-type": mimeType(filePath),
          "content-length": String(stat.size),
          "cache-control": "no-store",
          "x-content-type-options": "nosniff",
          "content-disposition": `${isDownload ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(fileName)}`
        };
        if (ext === ".html") {
          headers["content-security-policy"] = "default-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; object-src 'none'; frame-ancestors 'self'";
        }
        return new Response(request.method === "HEAD" ? null : content, { headers });
      } catch {
        return new Response("Not found", { status: 404 });
      }
    }
  }));
  new StudyRpcService(ctx, async (endpoint, payload = {}, signal, peer) => {
    if (isMutation(endpoint) && (peer?.principal?.kind !== "owner" || peer?.interactions !== "answer")) {
      return { ok: false, error: { code: "study/unauthorized", message: "\u8BE5\u64CD\u4F5C\u9700\u8981\u5728\u5F53\u524D\u767B\u5F55\u4F1A\u8BDD\u4E2D\u6267\u884C" } };
    }
    try {
      switch (endpoint) {
        case "sourceList":
          return { ok: true, data: sources.list() };
        case "sourceInspect":
          return { ok: true, data: await sources.inspect(payload.source_id, signal) };
        case "sourceAdd":
          return { ok: true, data: await sources.add(payload, signal) };
        case "sourceRemove":
          return { ok: true, data: sources.remove(payload.source_id) };
        case "sourceSync":
          return { ok: true, data: await sources.sync(payload.source_id, payload.course_codes, signal) };
        case "taxonomyList":
          return { ok: true, data: papers.taxonomyList(payload.course_codes ?? []) };
        case "questionSearch":
          return { ok: true, data: executeReadTool(services, "study_question_search", payload) };
        case "questionBrowse":
          return { ok: true, data: browseQuestions(db, papers, payload) };
        case "questionGet":
          return { ok: true, data: executeReadTool(services, "study_question_get", payload) };
        case "progressMark":
          return { ok: true, data: progress.mark(payload) };
        case "progressUnmark":
          return { ok: true, data: progress.unmark(payload) };
        case "mistakeMark":
          return { ok: true, data: mistakes.mark(payload) };
        case "mistakeUpdate":
          return { ok: true, data: mistakes.update(payload) };
        case "mistakeDelete":
          return { ok: true, data: mistakes.delete(payload.mistake_id) };
        case "mistakeDraft":
          return { ok: true, data: mistakes.draft(payload) };
        case "mistakeDraftList":
          return { ok: true, data: mistakes.listDrafts() };
        case "mistakeDraftDismiss":
          return { ok: true, data: mistakes.dismissDraft(payload.draft_id) };
        case "mistakeCommit":
          assertRpcConfirmation(payload.confirmed);
          return { ok: true, data: await mistakes.commit(payload.draft_id, signal) };
        case "mistakeList":
          return { ok: true, data: mistakes.list(payload) };
        case "mistakeReview":
          return { ok: true, data: mistakes.review(payload) };
        case "paperAssembleMistakes":
          return { ok: true, data: mistakes.assembleMistakes(payload) };
        case "paperAssemble":
          return { ok: true, data: papers.assemble(payload) };
        case "paperAssembleCustom":
          return { ok: true, data: papers.assembleFromKeys(payload) };
        case "paperGet":
          return { ok: true, data: papers.get(payload.paper_id) };
        case "paperItemsUpdate":
          return { ok: true, data: papers.updateItems(payload.paper_id, payload.items) };
        case "paperCommentUpdate":
          return { ok: true, data: papers.updateComments(payload.paper_id, payload.comments) };
        case "paperDelete":
          return { ok: true, data: papers.deletePaper(payload.paper_id) };
        case "paperList":
          return { ok: true, data: papers.list() };
        case "variantPropose":
          return { ok: true, data: papers.proposeVariant(payload, payload) };
        case "variantCommit":
          assertRpcConfirmation(payload.confirmed);
          return { ok: true, data: papers.confirmVariant(payload.draft_id) };
        case "templateList":
          return { ok: true, data: await render.templates() };
        case "envCheck":
          return { ok: true, data: await latexEnv.detect(config.xelatexBin, signal) };
        case "envInstallLatex": {
          const current = await latexEnv.detect(config.xelatexBin, signal);
          if (current.available) return { ok: true, data: current };
          latexEnv.install({ mirrorBaseUrl: payload.mirrorBaseUrl || config.mirrorBaseUrl }).catch(() => {
          });
          return { ok: true, data: await latexEnv.detect(config.xelatexBin, signal) };
        }
        case "feedbackList":
          return { ok: true, data: feedback.list(payload) };
        case "feedbackSubmit":
          return { ok: true, data: await feedback.submit(payload, signal) };
        case "exportRender":
          return { ok: true, data: await render.render(payload, signal) };
        case "quickExport": {
          let paperResult;
          if (payload.paper_id) {
            paperResult = papers.get(payload.paper_id);
            if (!paperResult) throw new Error("\u6240\u9009\u8BD5\u5377\u4E0D\u5B58\u5728");
          } else if (payload.mode === "custom" && payload.custom_items?.length) {
            paperResult = papers.assembleFromKeys({
              title: payload.title,
              mode: "exam",
              items: payload.custom_items
            });
          } else if (payload.mode === "mistake") {
            paperResult = mistakes.assembleMistakes({
              course_codes: payload.course_codes ?? [],
              mistake_ids: payload.mistake_ids ?? [],
              count: payload.count ?? 8,
              original_redo_ratio: payload.original_redo_ratio ?? 0.5,
              include_similar: payload.include_similar !== false,
              title: payload.title,
              seed: payload.seed ?? Date.now()
            });
          } else {
            paperResult = papers.assemble({
              mode: payload.mode === "topic" ? "topic" : "exam",
              title: payload.title,
              course_codes: payload.course_codes ?? [],
              kp_ids: payload.kp_ids ?? [],
              types: payload.types ?? [],
              answer_origins: payload.answer_origins ?? [],
              difficulty_min: payload.difficulty_min,
              difficulty_max: payload.difficulty_max,
              year_from: payload.year_from,
              year_to: payload.year_to,
              count: payload.count ?? 8,
              score: payload.score ?? 10,
              seed: payload.seed ?? Date.now()
            });
          }
          const assembledCount = paperResult.items?.length ?? paperResult.assembled ?? 0;
          if (assembledCount === 0) {
            throw new Error(payload.mode === "mistake" ? "\u5F53\u524D\u7B5B\u9009\u4E0B\u6682\u65E0\u9519\u9898\uFF0C\u8BF7\u5148\u5728\u300C\u9898\u5E93\u4E0E\u9519\u9898\u300D\u4E2D\u6807\u8BB0\u9519\u9898" : "\u5F53\u524D\u7B5B\u9009\u6761\u4EF6\u4E0B\u672A\u5339\u914D\u5230\u9898\u76EE\uFF0C\u8BF7\u5148\u4E0B\u8F7D\u8BFE\u7A0B\u6216\u653E\u5BBD\u7B5B\u9009\u6761\u4EF6");
          }
          const format = payload.format === "ppt" ? "ppt" : "pdf";
          const template_id = payload.template_id || (format === "ppt" ? config.defaultPptTemplate : config.defaultPdfTemplate);
          const pdfMode = payload.pdf_mode || config.defaultPdfMode;
          const rendered = await render.render({
            paper_id: paperResult.paper_id,
            format,
            template_id,
            mode: pdfMode,
            options: payload.options ?? {}
          }, signal);
          return {
            ok: true,
            data: {
              paper: papers.get(paperResult.paper_id),
              gaps: paperResult.gaps ?? [],
              export: rendered
            }
          };
        }
        case "exportList": {
          const rows = db.prepare(`
            SELECT e.*, p.title AS paper_title
            FROM exports e
            LEFT JOIN papers p ON p.paper_id = e.paper_id
            ORDER BY e.created_at DESC LIMIT 60
          `).all();
          return { ok: true, data: rows };
        }
        default:
          return { ok: false, error: { code: "study/not-found", message: `\u4E0D\u652F\u6301\u7684\u64CD\u4F5C\uFF1A${endpoint}` } };
      }
    } catch (error) {
      return {
        ok: false,
        error: serializeError(error, endpoint)
      };
    }
  });
}
function executeReadTool(services, name2, payload) {
  if (name2 === "study_question_search") {
    return searchQuestions(services.db, services.papers, payload);
  }
  return questionDetails(services.db, services.config, payload);
}
function isMutation(endpoint) {
  return (/* @__PURE__ */ new Set([
    "sourceAdd",
    "sourceRemove",
    "sourceSync",
    "progressMark",
    "progressUnmark",
    "mistakeMark",
    "mistakeUpdate",
    "mistakeDelete",
    "mistakeDraft",
    "mistakeDraftDismiss",
    "mistakeCommit",
    "mistakeReview",
    "paperAssembleMistakes",
    "paperAssemble",
    "paperAssembleCustom",
    "paperDelete",
    "paperCommentUpdate",
    "variantPropose",
    "variantCommit",
    "exportRender",
    "quickExport",
    "paperItemsUpdate",
    "envInstallLatex",
    "feedbackSubmit"
  ])).has(endpoint);
}
function assertRpcConfirmation(confirmed) {
  if (confirmed !== true) {
    throw new Error("\u4FDD\u5B58\u8349\u7A3F\u9700\u8981\u660E\u786E\u786E\u8BA4");
  }
}
async function resolveKatexFile(bundleRoot, relPath) {
  const parts = String(relPath ?? "").split("/").filter(Boolean);
  if (!parts.length || parts.some((part) => part === "." || part === ".." || part.includes("\\") || part.includes("\0"))) {
    return null;
  }
  const candidates = [
    path8.join(bundleRoot, "dist", "katex"),
    path8.join(bundleRoot, "node_modules", "katex", "dist")
  ];
  try {
    const req = createRequire2(import.meta.url);
    candidates.push(path8.join(path8.dirname(req.resolve("katex/package.json")), "dist"));
  } catch {
  }
  for (const root of candidates) {
    const resolvedRoot = path8.resolve(root);
    const target = path8.resolve(resolvedRoot, ...parts);
    if (!target.startsWith(resolvedRoot + path8.sep)) continue;
    try {
      const [realRoot, realTarget] = await Promise.all([fs8.realpath(resolvedRoot), fs8.realpath(target)]);
      if (realTarget.startsWith(realRoot + path8.sep)) return realTarget;
    } catch {
    }
  }
  return null;
}
async function resolvePreviewFile(dataDir, relPath) {
  const parts = String(relPath ?? "").split("/").filter(Boolean);
  if (!parts.length || parts.some((part) => part === "." || part === ".." || part.includes("\\") || part.includes("\0"))) {
    return null;
  }
  let relative;
  if (parts[0] === "exports" && parts.length >= 4) {
    relative = path8.join("exports", ...parts.slice(1));
  } else if (parts[0] === "cache" && parts.length >= 5 && parts[3] === "assets") {
    relative = path8.join("cache", parts[1], "courses", parts[2], ...parts.slice(3));
  } else if (parts[0] === "personal" && parts.length >= 4 && parts[3] === "assets") {
    relative = path8.join("personal", "courses", parts[2], ...parts.slice(3));
  } else {
    return null;
  }
  const root = path8.resolve(dataDir);
  const file = path8.resolve(root, relative);
  if (!file.startsWith(root + path8.sep)) return null;
  try {
    const [realRoot, realFile] = await Promise.all([fs8.realpath(root), fs8.realpath(file)]);
    return realFile.startsWith(realRoot + path8.sep) ? realFile : null;
  } catch {
    return null;
  }
}
function mimeType(filePath) {
  return {
    ".pdf": "application/pdf",
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
    ".ttf": "font/ttf",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ".tex": "text/plain; charset=utf-8"
  }[path8.extname(filePath).toLowerCase()] ?? "application/octet-stream";
}
export {
  Config,
  apply,
  inject,
  name
};
//# sourceMappingURL=index.js.map
